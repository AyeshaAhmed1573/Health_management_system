import mongoose from 'mongoose';
import Review from '../Models/Review.model.js';
import Vendor from '../Models/Vendor.model.js';
import Pharmacy from '../Models/Pharmacy.model.js';
import Laboratory from '../Models/Laboratory.model.js';
import Doctor from '../Models/Doctor.model.js';
import { getUserId } from '../utils/access.js';
import { createAuditLog } from '../Services/auditLogService.js';

const fail = (res, status, error) => res.status(status).json({ success: false, error });
const audit = (req, action, review, extra = {}) =>
  createAuditLog({ userId: getUserId(req), action, entityType: 'Review', entityId: review._id, ipAddress: req.ip, userAgent: req.get('user-agent'), ...extra });

// A "vendor" target may be referenced by Vendor._id (marketplace), or by the
// legacy Pharmacy/Laboratory._id used on the /pharmacy and /lab listing pages.
async function resolveVendorId(targetId) {
  if (!mongoose.isValidObjectId(targetId)) return null;
  const direct = await Vendor.findById(targetId).select('_id');
  if (direct) return direct._id;
  const pharmacy = await Pharmacy.findById(targetId).select('vendorId');
  if (pharmacy?.vendorId) return pharmacy.vendorId;
  const lab = await Laboratory.findById(targetId).select('vendorId');
  if (lab?.vendorId) return lab.vendorId;
  return null;
}

async function resolveTarget(targetType, targetId) {
  if (targetType === 'doctor') {
    const doctor = await Doctor.findById(targetId).select('_id');
    return doctor ? { kind: 'doctor', id: doctor._id } : null;
  }
  const vendorId = await resolveVendorId(targetId);
  return vendorId ? { kind: 'vendor', id: vendorId } : null;
}

// Recompute rating.average / rating.count from actual reviews.
async function recomputeRating(target) {
  const match = target.kind === 'doctor' ? { doctorId: target.id, targetType: 'doctor' } : { vendorId: target.id, targetType: 'vendor' };
  const [agg] = await Review.aggregate([{ $match: match }, { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  const rating = { average: agg ? parseFloat(agg.avg.toFixed(2)) : 0, count: agg?.count || 0 };

  if (target.kind === 'doctor') {
    await Doctor.updateOne({ _id: target.id }, { rating });
    return;
  }
  await Vendor.updateOne({ _id: target.id }, { rating });
  // Keep the legacy Pharmacy/Laboratory rating fields in sync (used by /pharmacy & /lab cards)
  await Pharmacy.updateMany({ vendorId: target.id }, { rating });
  await Laboratory.updateMany({ vendorId: target.id }, { rating });
}

// POST /api/reviews  { targetType: 'vendor'|'doctor', targetId, rating, title?, comment? }
export async function createReview(req, res) {
  try {
    const { targetType = 'vendor', targetId, rating, title = '', comment = '' } = req.body || {};
    const stars = Number(rating);
    if (!targetId || !Number.isInteger(stars) || stars < 1 || stars > 5) {
      return fail(res, 400, 'targetId and a rating between 1 and 5 are required');
    }

    const target = await resolveTarget(targetType, targetId);
    if (!target) return fail(res, 404, 'Doctor or shop not found');

    const userId = getUserId(req);
    // For doctor reviews vendorId stores the doctor id: the legacy unique index
    // { userId, vendorId } then enforces one review per patient per target.
    const match = target.kind === 'doctor'
      ? { userId, targetType: 'doctor', doctorId: target.id }
      : { userId, targetType: 'vendor', vendorId: target.id };

    const existing = await Review.findOne(match);
    let review;
    if (existing) {
      existing.rating = stars;
      existing.title = String(title).slice(0, 120);
      existing.comment = String(comment).slice(0, 2000);
      review = await existing.save();
    } else {
      review = await Review.create({
        userId,
        targetType: target.kind,
        vendorId: target.id, // doctor reviews reuse this slot for the unique index
        doctorId: target.kind === 'doctor' ? target.id : undefined,
        rating: stars,
        title: String(title).slice(0, 120),
        comment: String(comment).slice(0, 2000),
      });
    }

    await recomputeRating(target);
    await audit(req, 'review_submitted', review, { changes: { targetType: target.kind, targetId: String(target.id), rating: stars } });
    res.status(existing ? 200 : 201).json({ success: true, review });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

// GET /api/reviews?targetType=vendor|doctor&targetId=...
export async function listReviews(req, res) {
  try {
    const { targetType = 'vendor', targetId } = req.query;
    if (!targetId) return fail(res, 400, 'targetId is required');

    const target = await resolveTarget(targetType, targetId);
    if (!target) return res.json({ success: true, reviews: [], average: 0, count: 0 });

    const match = target.kind === 'doctor' ? { doctorId: target.id, targetType: 'doctor' } : { vendorId: target.id, targetType: 'vendor' };
    const reviews = await Review.find(match)
      .populate('userId', 'name')
      .populate('doctorId', 'specialization')
      .populate('vendorId', 'businessName type')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const count = reviews.length;
    const average = count ? parseFloat((reviews.reduce((s, r) => s + r.rating, 0) / count).toFixed(2)) : 0;
    res.json({ success: true, reviews, average, count });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

// DELETE /api/reviews/:id — the patient who wrote it can remove it
export async function deleteReview(req, res) {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return fail(res, 404, 'Review not found');
    if (String(review.userId) !== getUserId(req)) return fail(res, 403, 'You can only delete your own review');

    const target = review.targetType === 'doctor'
      ? { kind: 'doctor', id: review.doctorId }
      : { kind: 'vendor', id: review.vendorId };
    await Review.deleteOne({ _id: review._id });
    if (target.id) await recomputeRating(target);
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

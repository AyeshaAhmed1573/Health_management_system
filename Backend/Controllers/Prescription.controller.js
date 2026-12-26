import Prescription from '../Models/Prescription.model.js';
import Appointment from '../Models/Appointment.model.js';
import Doctor from '../Models/Doctor.model.js';
import Pharmacy from '../Models/Pharmacy.model.js';
import Vendor from '../Models/Vendor.model.js';
import Order from '../Models/Order.model.js';
import Transaction from '../Models/Transaction.model.js';
import { createCharge } from '../Services/paymentService.js';
import { authorizeProfileAccess, getUserId } from '../utils/access.js';
import { notify } from '../Services/notificationService.js';
import { createAuditLog } from '../Services/auditLogService.js';
import { emitDoctorDashboardRefresh } from '../socket/socketServer.js';
import { serverError } from '../utils/httpError.js';

const fail = (res, status, error) =>
  status >= 500
    ? serverError(res, error, 'request')
    : res.status(status).json({ success: false, error });
const audit = (req, action, rx, extra = {}) =>
  createAuditLog({ userId: getUserId(req), action, entityType: 'Prescription', entityId: rx._id, ipAddress: req.ip, userAgent: req.get('user-agent'), ...extra });

// POST /api/prescriptions  (verified doctor, for one of their appointments)
export async function createPrescription(req, res) {
  try {
    const { appointmentId, medicines, diagnosis, notes, validUntil, remindersEnabled } = req.body;
    const doctor = await Doctor.findOne({ userId: getUserId(req) });
    if (!doctor || doctor.verificationStatus !== 'verified') return fail(res, 403, 'Only verified doctors can issue prescriptions');

    const appt = await Appointment.findById(appointmentId);
    if (!appt || String(appt.doctorId) !== String(doctor._id)) return fail(res, 404, 'Appointment not found');
    if (!['confirmed', 'completed'].includes(appt.status)) return fail(res, 400, 'Appointment must be confirmed or completed');

    const rx = await Prescription.create({
      userId: appt.userId, profileId: appt.profileId, doctorId: doctor._id, appointmentId: appt._id,
      medicines, diagnosis, notes, validUntil, remindersEnabled,
    });
    await Promise.all([
      notify(appt.userId, { type: 'prescription_issued', title: 'New prescription', message: 'Your doctor has issued a prescription.', refModel: 'Prescription', refId: rx._id, email: true }),
      audit(req, 'prescription_issued', rx),
    ]);
    emitDoctorDashboardRefresh(getUserId(req));
    res.status(201).json({ success: true, prescription: rx });
  } catch (err) {
    fail(
      res,
      err.name === 'ValidationError' ? 400 : 500,
      err.name === 'ValidationError'
        ? 'Some prescription details are missing or invalid. Please check and try again.'
        : err
    );
  }
}

// GET /api/prescriptions/profile/:profileId
export async function getProfilePrescriptions(req, res) {
  try {
    const access = await authorizeProfileAccess(req.user, req.params.profileId);
    if (!access.ok) return fail(res, access.status, access.reason);
    const prescriptions = await Prescription.find({ profileId: req.params.profileId })
      .populate({ path: 'doctorId', select: 'specialization userId', populate: { path: 'userId', select: 'name' } })
      .populate('sharedWith.pharmacyId', 'pharmacyName')
      .sort({ issuedAt: -1 });
    res.json({ success: true, prescriptions });
  } catch (err) {
    fail(res, 500, err);
  }
}

// GET /api/prescriptions/:id  (also pharmacies the patient shared it with)
export async function getPrescription(req, res) {
  try {
    const rx = await Prescription.findById(req.params.id);
    if (!rx) return fail(res, 404, 'Prescription not found');
    const access = await authorizeProfileAccess(req.user, rx.profileId);
    let allowed = access.ok;
    if (!allowed && req.user.role === 'pharmacy') {
      const ph = await Pharmacy.findOne({ userId: getUserId(req), verificationStatus: 'verified' }).select('_id');
      allowed = Boolean(ph && rx.sharedWith.some((s) => String(s.pharmacyId) === String(ph._id)));
    }
    if (!allowed) return fail(res, 403, 'You do not have access to this prescription');
    res.json({ success: true, prescription: rx });
  } catch (err) {
    fail(res, 500, err);
  }
}

// POST /api/prescriptions/:id/share  { pharmacyId, consent: true }  (patient)
export async function shareWithPharmacy(req, res) {
  try {
    const { pharmacyId, consent, deliveryInfo } = req.body;
    if (consent !== true) return fail(res, 400, 'Explicit consent is required to share a prescription');
    const rx = await Prescription.findById(req.params.id);
    if (!rx) return fail(res, 404, 'Prescription not found');
    const access = await authorizeProfileAccess(req.user, rx.profileId, { write: true });
    if (!access.ok) return fail(res, access.status, access.reason);

    const doctor = await Doctor.findById(rx.doctorId).select('verificationStatus');
    if (doctor?.verificationStatus !== 'verified') return fail(res, 400, 'Only prescriptions from verified doctors can be transmitted');
    if (rx.validUntil && rx.validUntil < new Date()) return fail(res, 400, 'Prescription has expired');

    const pharmacy = await Pharmacy.findOne({ _id: pharmacyId, verificationStatus: 'verified' });
    if (!pharmacy) return fail(res, 404, 'Partner pharmacy not found');
    const existing = rx.sharedWith.find((s) => String(s.pharmacyId) === String(pharmacy._id));
    if (existing) {
      // Re-sharing updates the delivery details instead of failing
      existing.deliveryInfo = deliveryInfo || existing.deliveryInfo;
    } else {
      rx.sharedWith.push({ pharmacyId: pharmacy._id, consentGivenBy: getUserId(req), deliveryInfo });
    }
    await rx.save();
    await Promise.all([
      notify(pharmacy.userId, { type: 'prescription_issued', title: 'Prescription received', message: 'A patient shared a verified digital prescription with your pharmacy.', refModel: 'Prescription', refId: rx._id }),
      audit(req, 'prescription_shared', rx, { newState: { pharmacyId: String(pharmacy._id) } }),
    ]);
    res.json({ success: true, prescription: rx });
  } catch (err) {
    fail(res, 500, err);
  }
}

// POST /api/prescriptions/:id/respond  { action: 'accept' | 'reject', note? }  (pharmacy)
export async function respondToPrescription(req, res) {
  try {
    const { action, note } = req.body;
    if (!['accept', 'reject'].includes(action)) return fail(res, 400, "action must be 'accept' or 'reject'");
    const ph = await Pharmacy.findOne({ userId: getUserId(req), verificationStatus: 'verified' }).select('_id pharmacyName');
    if (!ph) return fail(res, 403, 'Verified pharmacy account required');
    const rx = await Prescription.findById(req.params.id);
    if (!rx) return fail(res, 404, 'Prescription not found');
    const entry = rx.sharedWith.find((s) => String(s.pharmacyId) === String(ph._id));
    if (!entry) return fail(res, 404, 'This prescription was not shared with your pharmacy');
    if (entry.status !== 'pending') {
      // Allow the pharmacy to update the fee on an accepted-but-unpaid prescription
      if (entry.status === 'accepted' && action === 'accept' && entry.paymentStatus !== 'paid') {
        if (req.body.serviceFee !== undefined) entry.serviceFee = Math.max(0, Number(req.body.serviceFee) || 0);
        if (note) entry.responseNote = String(note).slice(0, 300);
        await rx.save();
        return res.json({ success: true, prescription: rx });
      }
      return fail(res, 409, `Already ${entry.status}`);
    }

    entry.status = action === 'accept' ? 'accepted' : 'rejected';
    entry.respondedAt = new Date();
    entry.responseNote = note ? String(note).slice(0, 300) : undefined;
    if (action === 'accept' && req.body.serviceFee !== undefined) {
      entry.serviceFee = Math.max(0, Number(req.body.serviceFee) || 0);
    }
    await rx.save();
    await Promise.all([
      notify(rx.userId, {
        type: 'prescription_issued',
        title: action === 'accept' ? 'Prescription accepted' : 'Prescription declined',
        message: `${ph.pharmacyName} ${action === 'accept' ? 'accepted' : 'declined'} the prescription you shared.${note ? ` Note: ${note}` : ''}`,
        refModel: 'Prescription', refId: rx._id,
      }),
      audit(req, `prescription_${entry.status}`, rx, { newState: { pharmacyId: String(ph._id), note } }),
    ]);
    res.json({ success: true, prescription: rx });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

// POST /api/prescriptions/:id/payment-method  { pharmacyId, method: 'cod' }  (patient)
export async function setPrescriptionPaymentMethod(req, res) {
  try {
    const { pharmacyId, method } = req.body;
    if (method !== 'cod') return fail(res, 400, "method must be 'cod' (use /pay for online)");
    const rx = await Prescription.findById(req.params.id);
    if (!rx) return fail(res, 404, 'Prescription not found');
    const access = await authorizeProfileAccess(req.user, rx.profileId, { write: true });
    if (!access.ok) return fail(res, access.status, access.reason);
    const entry = rx.sharedWith.find((s) => String(s.pharmacyId) === String(pharmacyId));
    if (!entry) return fail(res, 404, 'Prescription not shared with this pharmacy');
    if (entry.status !== 'accepted') return fail(res, 400, 'Pharmacy has not accepted this prescription yet');
    entry.paymentMethod = 'cod';
    await rx.save();
    res.json({ success: true, prescription: rx });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

// POST /api/prescriptions/:id/pay  { pharmacyId }  (patient) - Stripe checkout for the accepted fee
export async function payPrescriptionOnline(req, res) {
  try {
    const { pharmacyId } = req.body;
    const rx = await Prescription.findById(req.params.id);
    if (!rx) return fail(res, 404, 'Prescription not found');
    const access = await authorizeProfileAccess(req.user, rx.profileId, { write: true });
    if (!access.ok) return fail(res, access.status, access.reason);
    const entry = rx.sharedWith.find((s) => String(s.pharmacyId) === String(pharmacyId));
    if (!entry) return fail(res, 404, 'Prescription not shared with this pharmacy');
    if (entry.status !== 'accepted') return fail(res, 400, 'Pharmacy has not accepted this prescription yet');
    if (entry.paymentStatus === 'paid') return fail(res, 409, 'Already paid');
    if (!(entry.serviceFee > 0)) return fail(res, 400, 'No fee to pay for this prescription');

    let tx = await Transaction.findOne({ kind: 'prescription_fee', refId: rx._id, contextPharmacyId: pharmacyId, status: 'pending' });
    if (!tx) {
      try {
        tx = await Transaction.create({
          userId: getUserId(req), profileId: rx.profileId, kind: 'prescription_fee', refId: rx._id,
          amount: entry.serviceFee, method: 'online', description: 'Prescription service fee',
          contextPharmacyId: pharmacyId,
        });
      } catch (err) {
        if (err.code === 11000) return fail(res, 409, 'A payment for this prescription already exists');
        throw err;
      }
    }
    const charge = await createCharge({ transactionId: tx._id, amount: tx.amount, currency: tx.currency });
    tx.provider = process.env.PAYMENT_PROVIDER || 'mock';
    tx.providerRef = charge.providerRef;
    await tx.save();
    entry.paymentMethod = 'online';
    await rx.save();
    res.status(201).json({ success: true, transaction: tx, checkout: charge.checkout });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

// GET /api/prescriptions/shared-with-me  (pharmacy)
export async function getSharedWithPharmacy(req, res) {
  try {
    const ph = await Pharmacy.findOne({ userId: getUserId(req), verificationStatus: 'verified' }).select('_id');
    if (!ph) return fail(res, 403, 'Verified pharmacy account required');
    const prescriptions = await Prescription.find({ 'sharedWith.pharmacyId': ph._id }).sort({ issuedAt: -1 })
      .populate('userId', 'name phone')
      .populate('profileId', 'name allergies')

    const fulfillmentByRx = new Map();
    const vendor = await Vendor.findOne({ ownerUserId: getUserId(req), type: 'pharmacy' }).select('_id');
    if (vendor && prescriptions.length) {
      const rxIds = prescriptions.map((rx) => rx._id);
      const orders = await Order.find({
        'subOrders.vendorId': vendor._id,
        'subOrders.items.prescriptionId': { $in: rxIds },
      }).select('orderNumber createdAt subOrders').lean();

      for (const order of orders) {
        for (const so of order.subOrders) {
          const rxItems = (so.items || []).filter((it) => rxIds.some((id) => String(it.prescriptionId) === String(id)));
          if (!rxItems.length) continue;
          for (const it of rxItems) {
            const key = String(it.prescriptionId);
            if (!fulfillmentByRx.has(key)) fulfillmentByRx.set(key, []);
            fulfillmentByRx.get(key).push({
              orderNumber: order.orderNumber,
              orderId: order._id,
              status: so.orderStatus || so.bookingStatus,
              paymentStatus: so.paymentStatus,
              items: rxItems.map((i) => ({ name: i.name, quantity: i.quantity })),
              totalAmount: so.totalAmount,
              createdAt: order.createdAt,
            });
          }
        }
      }
    }

    // Plain objects: custom fields don't survive Mongoose document serialization
    const out = prescriptions.map((rx) => {
      const o = rx.toObject();
      o.fulfillment = fulfillmentByRx.get(String(rx._id)) || [];
      o.sharedInfo = rx.sharedWith.find((s) => String(s.pharmacyId) === String(ph._id)) || null;
      return o;
    });
    res.json({ success: true, prescriptions: out });
  } catch (err) {
    fail(res, 500, err);
  }
}

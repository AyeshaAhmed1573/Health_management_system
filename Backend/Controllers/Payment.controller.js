import Transaction from '../Models/Transaction.model.js';
import Appointment from '../Models/Appointment.model.js';
import LabBooking from '../Models/LabBooking.model.js';
import MedicineOrder from '../Models/MedicineOrder.model.js';
import Order from '../Models/Order.model.js';
import Doctor from '../Models/Doctor.model.js';
import Pharmacy from '../Models/Pharmacy.model.js';
import Vendor from '../Models/Vendor.model.js';
import Laboratory from '../Models/Laboratory.model.js';
import Prescription from '../Models/Prescription.model.js';
import { getUserId, isAdmin } from '../utils/access.js';
import { createCharge, mockConfirmAllowed, verifyWebhook, refundCharge, constructStripeEvent, retrieveCheckoutSession } from '../Services/paymentService.js';
import { notify } from '../Services/notificationService.js';
import { createAuditLog } from '../Services/auditLogService.js';
import { serverError } from '../utils/httpError.js';

const fail = (res, status, error) =>
  status >= 500
    ? serverError(res, error, 'request')
    : res.status(status).json({ success: false, error });
const audit = (req, action, tx, extra = {}) =>
  createAuditLog({ userId: req ? getUserId(req) : tx.userId, action, entityType: 'Transaction', entityId: tx._id, ipAddress: req?.ip, userAgent: req?.get?.('user-agent'), ...extra });

// The payable amount ALWAYS comes from the database, never from the client.
const PAYABLES = {
  appointment: { model: Appointment, amount: (d) => d.fee, paid: (d) => d.paymentStatus === 'paid', mark: (d, s) => { d.paymentStatus = s; } },
  lab_booking: { model: LabBooking, amount: (d) => d.totalAmount, paid: (d) => d.paymentStatus === 'paid', mark: (d, s) => { d.paymentStatus = s; } },
  pharmacy_order: { model: MedicineOrder, amount: (d) => d.totalAmount, paid: (d) => d.paymentStatus === 'paid', mark: (d, s) => { d.paymentStatus = s; } },
  marketplace_order: {
    model: Order,
    amount: (d) => d.totalAmount,
    paid: (d) => d.paymentStatus === 'paid',
    mark: (d, s) => { d.paymentStatus = s; d.subOrders.forEach((so) => { so.paymentStatus = s; }); },
  },
  prescription_fee: {
    model: Prescription,
    amount: () => 0, // real amount lives on the sharedWith entry; tx.amount is authoritative
    paid: () => false,
    mark: () => {}, // handled in settle() via contextPharmacyId
  },
};
const DESCRIPTIONS = { appointment: 'Doctor consultation', lab_booking: 'Laboratory booking', pharmacy_order: 'Pharmacy order', marketplace_order: 'Marketplace order' };

const bankDetails = () => ({
  bankName: process.env.BANK_NAME || '',
  accountTitle: process.env.BANK_ACCOUNT_TITLE || '',
  accountNumber: process.env.BANK_ACCOUNT_NUMBER || '',
  iban: process.env.BANK_IBAN || '',
});

// userIds of the vendors/doctors allowed to confirm a payable's bank transfer
async function payableOwnerIds(kind, refId) {
  try {
    if (kind === 'appointment') {
      const a = await Appointment.findById(refId).select('doctorId');
      const d = a && await Doctor.findById(a.doctorId).select('userId');
      return d ? [String(d.userId)] : [];
    }
    if (kind === 'lab_booking') {
      const b = await LabBooking.findById(refId).select('vendorId labId');
      const ids = [];
      if (b?.vendorId) {
        const v = await Vendor.findById(b.vendorId).select('ownerUserId');
        if (v) ids.push(String(v.ownerUserId));
      }
      if (b?.labId) {
        const l = await Laboratory.findById(b.labId).select('userId');
        if (l?.userId) ids.push(String(l.userId));
      }
      return ids;
    }
    if (kind === 'pharmacy_order') {
      const o = await MedicineOrder.findById(refId).select('pharmacyId');
      const p = o && await Pharmacy.findById(o.pharmacyId).select('userId');
      return p ? [String(p.userId)] : [];
    }
    if (kind === 'marketplace_order') {
      const o = await Order.findById(refId).select('subOrders.vendorId');
      const vids = [...new Set((o?.subOrders || []).map((s) => String(s.vendorId)))];
      const vs = await Vendor.find({ _id: { $in: vids } }).select('ownerUserId');
      return vs.map((v) => String(v.ownerUserId));
    }
  } catch { /* fall through */ }
  return [];
}

async function settle(tx, status, { providerRef, failureReason } = {}) {
  if (tx.status === status) return tx;
  tx.status = status;
  if (providerRef) tx.providerRef = providerRef;
  if (status === 'succeeded') tx.paidAt = new Date();
  if (status === 'failed') tx.failureReason = failureReason;
  if (status === 'refunded') tx.refundedAt = new Date();
  await tx.save();

  const spec = PAYABLES[tx.kind];
  const doc = await spec.model.findById(tx.refId);
  if (doc) {
    spec.mark(doc, status === 'succeeded' ? 'paid' : status === 'refunded' ? 'refunded' : 'pending');
    if (tx.kind === 'prescription_fee' && tx.contextPharmacyId) {
      const entry = doc.sharedWith?.find((s) => String(s.pharmacyId) === String(tx.contextPharmacyId));
      if (entry) {
        entry.paymentStatus = status === 'succeeded' ? 'paid' : 'unpaid';
        if (status === 'succeeded') entry.paidAt = new Date();
      }
    }
    await doc.save();
  }
  if (status === 'succeeded') {
    await notify(tx.userId, { type: 'payment_received', title: 'Payment received', message: `${tx.currency} ${tx.amount} paid for ${DESCRIPTIONS[tx.kind].toLowerCase()}.`, refModel: 'Transaction', refId: tx._id });
  }
  return tx;
}

// POST /api/payments/intent  { kind, refId, method }
export async function createPaymentIntent(req, res) {
  try {
    const { kind, refId, method } = req.body;
    const spec = PAYABLES[kind];
    if (!spec || !refId) return fail(res, 400, `kind must be one of: ${Object.keys(PAYABLES).join(', ')}, and refId is required`);

    const doc = await spec.model.findById(refId);
    if (!doc || String(doc.userId) !== getUserId(req)) return fail(res, 404, 'Item not found');
    if (spec.paid(doc)) return fail(res, 409, 'Already paid');
    if (doc.status === 'cancelled') return fail(res, 400, 'Cancelled items cannot be paid');
    const amount = spec.amount(doc);
    if (!(amount > 0)) return fail(res, 400, 'Nothing to pay for this item');

    let tx = await Transaction.findOne({ kind, refId, status: 'pending' });
    if (!tx) {
      try {
        tx = await Transaction.create({ userId: getUserId(req), profileId: doc.profileId, kind, refId, amount, method, description: DESCRIPTIONS[kind] });
      } catch (err) {
        if (err.code === 11000) return fail(res, 409, 'A payment for this item already exists');
        throw err;
      }
    }
    const charge = await createCharge({ transactionId: tx._id, amount: tx.amount, currency: tx.currency });
    tx.provider = process.env.PAYMENT_PROVIDER || 'mock';
    tx.providerRef = charge.providerRef;
    await tx.save();
    await audit(req, 'payment_created', tx);
    res.status(201).json({ success: true, transaction: tx, checkout: charge.checkout });
  } catch (err) {
    fail(res, 500, err);
  }
}

// POST /api/payments/bank-transfer  { kind, refId } - start a manual bank-transfer payment
export async function createBankTransfer(req, res) {
  try {
    const { kind, refId } = req.body;
    const spec = PAYABLES[kind];
    if (!spec || !refId) return fail(res, 400, `kind must be one of: ${Object.keys(PAYABLES).join(', ')}, and refId is required`);

    const doc = await spec.model.findById(refId);
    if (!doc || String(doc.userId) !== getUserId(req)) return fail(res, 404, 'Item not found');
    if (spec.paid(doc)) return fail(res, 409, 'Already paid');
    if (doc.status === 'cancelled') return fail(res, 400, 'Cancelled items cannot be paid');
    const amount = spec.amount(doc);
    if (!(amount > 0)) return fail(res, 400, 'Nothing to pay for this item');

    let tx = await Transaction.findOne({ kind, refId, status: 'pending' });
    if (!tx) {
      try {
        tx = await Transaction.create({
          userId: getUserId(req), profileId: doc.profileId, kind, refId, amount,
          method: 'bank_transfer', provider: 'bank_transfer', description: DESCRIPTIONS[kind],
        });
      } catch (err) {
        if (err.code === 11000) return fail(res, 409, 'A payment for this item already exists');
        throw err;
      }
    }
    await audit(req, 'payment_bank_transfer_started', tx);
    res.status(201).json({ success: true, transaction: tx, bankDetails: bankDetails() });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

// POST /api/payments/:id/bank-reference  { reference } - patient submits their bank txn ID
export async function submitBankReference(req, res) {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx || String(tx.userId) !== getUserId(req)) return fail(res, 404, 'Transaction not found');
    if (tx.status !== 'pending') return fail(res, 409, `Transaction is already ${tx.status}`);
    if (tx.method !== 'bank_transfer') return fail(res, 400, 'Only bank transfer payments accept a reference');
    const reference = String(req.body?.reference || '').trim();
    if (!reference) return fail(res, 400, 'Transaction reference is required');
    tx.bankReference = reference.slice(0, 120);
    await tx.save();
    await audit(req, 'payment_reference_submitted', tx);
    res.json({ success: true, transaction: tx });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

// POST /api/payments/vendor-confirm  { kind, refId } - the vendor/doctor confirms the transfer arrived
export async function vendorConfirmPayment(req, res) {
  try {
    const { kind, refId } = req.body;
    const spec = PAYABLES[kind];
    if (!spec || !refId) return fail(res, 400, `kind must be one of: ${Object.keys(PAYABLES).join(', ')}, and refId is required`);

    const tx = await Transaction.findOne({ kind, refId, status: 'pending' });
    if (!tx) return fail(res, 404, 'No pending payment for this item');
    if (tx.method !== 'bank_transfer') return fail(res, 400, 'Only bank transfer payments can be confirmed manually');

    const doc = await spec.model.findById(refId);
    if (!doc) return fail(res, 404, 'Item not found');

    const ownerIds = await payableOwnerIds(kind, refId);
    if (!isAdmin(req.user) && !ownerIds.includes(getUserId(req))) {
      return fail(res, 403, 'Only the assigned vendor/doctor can confirm this payment');
    }

    await settle(tx, 'succeeded');
    await audit(req, 'payment_vendor_confirmed', tx);
    res.json({ success: true, transaction: tx });
  } catch (err) {
    fail(res, 500, err.message);
  }
}

// POST /api/payments/:id/confirm - sandbox only (mock provider, non-production)
export async function confirmMockPayment(req, res) {
  try {
    if (!mockConfirmAllowed()) return fail(res, 403, 'Manual confirmation is only available with the mock provider outside production');
    const tx = await Transaction.findById(req.params.id);
    if (!tx || String(tx.userId) !== getUserId(req)) return fail(res, 404, 'Transaction not found');
    if (tx.status !== 'pending') return fail(res, 409, `Transaction is already ${tx.status}`);
    await settle(tx, 'succeeded');
    await audit(req, 'payment_succeeded', tx);
    res.json({ success: true, transaction: tx });
  } catch (err) {
    fail(res, 500, err);
  }
}

// POST /api/payments/verify-session { sessionId } - Stripe return-URL fallback when no webhook is configured
export async function verifySessionPayment(req, res) {
  try {
    if ((process.env.PAYMENT_PROVIDER || 'mock') !== 'stripe') return fail(res, 400, 'Session verification is only available with the Stripe provider');
    const { sessionId } = req.body;
    if (!sessionId) return fail(res, 400, 'sessionId is required');
    const tx = await Transaction.findOne({ providerRef: sessionId });
    if (!tx || String(tx.userId) !== getUserId(req)) return fail(res, 404, 'Transaction not found');
    if (tx.status !== 'pending') return res.json({ success: true, transaction: tx, paid: tx.status === 'succeeded' });
    const session = await retrieveCheckoutSession(sessionId);
    if (session.payment_status === 'paid') {
      await settle(tx, 'succeeded');
      await audit(req, 'payment_succeeded', tx);
    }
    res.json({ success: true, transaction: tx, paid: session.payment_status === 'paid' });
  } catch (err) {
    fail(res, 500, err);
  }
}

// POST /api/payments/webhook - called by the gateway, authenticated by HMAC signature
export async function paymentWebhook(req, res) {
  try {
    if ((process.env.PAYMENT_PROVIDER || 'mock') === 'stripe') {
      const event = constructStripeEvent(req.rawBody, req.get('stripe-signature'));
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const tx = await Transaction.findOne({ providerRef: session.id });
        if (tx && tx.status === 'pending') {
          await settle(tx, 'succeeded');
          await audit(null, 'payment_succeeded', tx);
        }
      }
      return res.json({ received: true });
    }
    if (!verifyWebhook(req.rawBody, req.get('x-signature'))) return fail(res, 401, 'Invalid signature');
    const { transactionId, status, providerRef, failureReason } = req.body;
    const tx = await Transaction.findById(transactionId);
    if (!tx) return fail(res, 404, 'Transaction not found');
    if (tx.status === 'pending' && ['succeeded', 'failed'].includes(status)) {
      await settle(tx, status, { providerRef, failureReason });
      await audit(null, status === 'succeeded' ? 'payment_succeeded' : 'payment_failed', tx);
    }
    res.json({ success: true }); // idempotent: repeats are acknowledged
  } catch (err) {
    fail(res, 500, err);
  }
}

// GET /api/payments/history?kind=&status=
export async function getTransactionHistory(req, res) {
  try {
    const filter = isAdmin(req.user) && req.query.all === 'true' ? {} : { userId: getUserId(req) };
    if (req.query.kind) filter.kind = req.query.kind;
    if (req.query.status) filter.status = req.query.status;
    const transactions = await Transaction.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, transactions });
  } catch (err) {
    fail(res, 500, err);
  }
}

// GET /api/payments/:id
export async function getTransaction(req, res) {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx || (String(tx.userId) !== getUserId(req) && !isAdmin(req.user))) return fail(res, 404, 'Transaction not found');
    res.json({ success: true, transaction: tx });
  } catch (err) {
    fail(res, 500, err);
  }
}

// POST /api/payments/:id/refund  (admin)
export async function refundTransaction(req, res) {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx) return fail(res, 404, 'Transaction not found');
    if (tx.status !== 'succeeded') return fail(res, 400, 'Only succeeded payments can be refunded');
    await refundCharge(tx);
    await settle(tx, 'refunded');
    await audit(req, 'payment_refunded', tx, { reason: req.body?.reason });
    res.json({ success: true, transaction: tx });
  } catch (err) {
    fail(res, 500, err);
  }
}

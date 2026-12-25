import crypto from 'crypto';
import Stripe from 'stripe';

/**
 * Payment-gateway adapter (SRS 4.7). Everything outside this file talks to the
 * gateway only through createCharge()/verifyWebhook()/refund(), so swapping in
 * Stripe, JazzCash or Easypaisa means implementing the same three functions.
 *
 * PAYMENT_PROVIDER=mock (default) lets the whole flow work without a merchant account;
 * it is refused when NODE_ENV=production.
 * PAYMENT_PROVIDER=stripe uses Stripe Checkout (hosted page) + webhook/return verification.
 */
const provider = () => process.env.PAYMENT_PROVIDER || 'mock';

const clientUrl = () => process.env.CLIENT_URL || process.env.FRONTEND_URL || 'http://localhost:5173';

let _stripe;
function stripe() {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
    _stripe = new Stripe(key);
  }
  return _stripe;
}

export function assertProviderUsable() {
  if (provider() === 'mock' && process.env.NODE_ENV === 'production') {
    throw new Error('PAYMENT_PROVIDER=mock cannot be used in production');
  }
}

export async function createCharge({ transactionId, amount, currency }) {
  assertProviderUsable();
  if (provider() === 'mock') {
    return { providerRef: `mock_${crypto.randomBytes(8).toString('hex')}`, checkout: { transactionId, amount, currency } };
  }
  if (provider() === 'stripe') {
    const session = await stripe().checkout.sessions.create({
      mode: 'payment',
      client_reference_id: String(transactionId),
      metadata: { transactionId: String(transactionId) },
      line_items: [{
        price_data: {
          currency: String(currency || 'PKR').toLowerCase(),
          product_data: { name: `HealthMS payment ${transactionId}` },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      }],
      success_url: `${clientUrl()}/payment/return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl()}/payment/return?cancelled=1`,
    });
    return { providerRef: session.id, checkout: { url: session.url, transactionId, sessionId: session.id } };
  }
  throw new Error(`Payment provider "${provider()}" is not implemented yet`);
}

export const mockConfirmAllowed = () => provider() === 'mock' && process.env.NODE_ENV !== 'production';

export function signPayload(rawBody) {
  return crypto.createHmac('sha256', process.env.PAYMENT_WEBHOOK_SECRET || '').update(rawBody).digest('hex');
}

export function verifyWebhook(rawBody, signature) {
  if (!process.env.PAYMENT_WEBHOOK_SECRET || !signature || !rawBody) return false;
  const a = Buffer.from(signPayload(rawBody)), b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Stripe webhook: verifies the stripe-signature header and returns the event.
export function constructStripeEvent(rawBody, signature) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) throw new Error('STRIPE_WEBHOOK_SECRET is not set');
  return stripe().webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);
}

export async function retrieveCheckoutSession(sessionId) {
  return stripe().checkout.sessions.retrieve(sessionId);
}

export async function refundCharge(tx) {
  assertProviderUsable();
  if (provider() === 'mock') return { ok: true };
  if (provider() === 'stripe' && tx?.providerRef) {
    const session = await stripe().checkout.sessions.retrieve(tx.providerRef);
    const pi = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;
    if (pi) {
      await stripe().refunds.create({ payment_intent: pi });
      return { ok: true };
    }
  }
  throw new Error(`Cannot refund: no refundable Stripe payment found for transaction ${tx?._id}`);
}

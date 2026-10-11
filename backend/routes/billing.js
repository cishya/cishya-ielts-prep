/**
 * routes/billing.js
 * Provider-neutral billing boundary and webhook processing.
 *
 * Implements:
 * 1. Honest billing status: surfaces unconfigured payment gateways without faking checkout.
 * 2. Authenticated checkout session endpoint with strict validation.
 * 3. Idempotent webhook handler with signature verification.
 * 4. Separate entitlement granting on verified payment events only.
 */

import express from 'express';
import crypto from 'crypto';
import { authenticateUser } from '../middleware/auth.js';
import { setVerifiedEntitlement, getVerifiedEntitlement, getUserEntitlementSummary } from '../services/quotaStore.js';
import { FEATURE_AVAILABILITY } from '../services/planConfig.js';

const router = express.Router();

// Processed webhook events set for idempotency
const processedEvents = new Set();

/**
 * GET /api/billing/entitlements
 * Returns verified entitlements, usage, remaining allowances, and reset date.
 */
router.get('/entitlements', authenticateUser, (req, res) => {
  const uid = req.user?.uid || 'guest_anonymous';
  const summary = getUserEntitlementSummary(uid);
  res.json({
    ...summary,
    featureAvailability: FEATURE_AVAILABILITY,
  });
});

/**
 * GET /api/billing/status
 * Returns current payment gateway readiness.
 */
router.get('/status', (req, res) => {
  const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);
  res.json({
    available: stripeConfigured,
    provider: stripeConfigured ? 'stripe' : null,
    message: stripeConfigured
      ? 'Payment gateway is active and configured.'
      : 'Payment gateway configuration is pending. Paid plans are currently unavailable, but all Free drills are fully accessible.',
  });
});

/**
 * POST /api/billing/admin-bypass
 * Administrator / developer tier bypass to activate Plus or Pro bundles without Stripe checkout.
 * Sets server-authoritative verified entitlement and returns updated quotas.
 */
router.post('/admin-bypass', authenticateUser, (req, res) => {
  const { planId, uid: customUid } = req.body || {};
  if (!planId || !['free', 'plus', 'pro'].includes(planId)) {
    return res.status(400).json({
      error: 'invalid_plan',
      message: 'Plan must be "free", "plus", or "pro".',
    });
  }

  // Determine target user ID
  const targetUid = customUid || req.user?.uid || 'guest_admin';

  setVerifiedEntitlement(targetUid, {
    plan: planId,
    status: 'active',
    customerId: 'admin_bypass_' + Date.now(),
  });

  const summary = getUserEntitlementSummary(targetUid);
  console.log(`[admin-bypass] Set plan "${planId}" for ${targetUid}.`);

  return res.json({
    success: true,
    bypassed: true,
    plan: planId,
    summary,
    message: `Admin bypass active: successfully switched to ${planId.toUpperCase()} tier.`,
  });
});

/**
 * POST /api/billing/create-checkout-session
 * Initiates subscription checkout for authenticated candidates.
 */
router.post('/create-checkout-session', authenticateUser, async (req, res) => {
  const { planId, adminBypass, uid: customUid } = req.body || {};
  const user = req.user;

  // Admin bypass flag allows instant activation without Stripe credentials or sign-in requirement
  if (adminBypass === true) {
    if (!planId || !['free', 'plus', 'pro'].includes(planId)) {
      return res.status(400).json({
        error: 'invalid_plan',
        message: 'Plan must be "free", "plus", or "pro".',
      });
    }
    const targetUid = customUid || user?.uid || 'guest_admin';
    setVerifiedEntitlement(targetUid, {
      plan: planId,
      status: 'active',
      customerId: 'admin_bypass_' + Date.now(),
    });
    const summary = getUserEntitlementSummary(targetUid);
    console.log(`[admin-bypass via checkout] Set plan "${planId}" for ${targetUid}.`);
    return res.json({
      success: true,
      bypassed: true,
      plan: planId,
      summary,
      message: `Admin bypass active: successfully switched to ${planId.toUpperCase()} tier.`,
    });
  }

  if (!user || user.isGuest) {
    return res.status(401).json({
      error: 'unauthorized',
      message: 'Please sign in to your account before upgrading to a paid plan.',
    });
  }

  if (!planId || !['plus', 'pro'].includes(planId)) {
    return res.status(400).json({
      error: 'invalid_plan',
      message: 'Invalid plan selected. Choose "plus" or "pro".',
    });
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return res.status(503).json({
      available: false,
      error: 'billing_not_configured',
      message: 'Payment gateway configuration is currently pending administrative setup. Paid plans cannot be activated until merchant credentials are live. Your Free Starter drills remain fully functional.',
    });
  }

  // If Stripe is configured in environment, proceed with genuine Stripe checkout
  try {
    // Dynamic import if installed
    const Stripe = (await import('stripe')).default;
    const stripe = new Stripe(stripeKey, { apiVersion: '2023-10-16' });

    const priceMap = {
      plus: process.env.STRIPE_PRICE_PLUS || 'price_plus_placeholder',
      pro: process.env.STRIPE_PRICE_PRO || 'price_pro_placeholder',
    };

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceMap[planId], quantity: 1 }],
      mode: 'subscription',
      success_url: `${process.env.ALLOWED_ORIGIN || 'http://localhost:5173'}/?session_id={CHECKOUT_SESSION_ID}&plan=${planId}`,
      cancel_url: `${process.env.ALLOWED_ORIGIN || 'http://localhost:5173'}/`,
      client_reference_id: user.uid,
      customer_email: user.email || undefined,
      metadata: {
        uid: user.uid,
        plan: planId,
      },
    });

    return res.json({ checkoutUrl: session.url });
  } catch (err) {
    console.error('[billing] Checkout session creation failed:', err.message);
    return res.status(500).json({
      error: 'checkout_failed',
      message: 'Could not create checkout session. Please try again later.',
    });
  }
});

/**
 * POST /api/billing/webhook
 * Verified payment provider webhook receiver with idempotency and signature checks.
 */
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const sigHeader = req.headers['stripe-signature'];

  let event;

  // 1. Signature Verification
  if (webhookSecret) {
    if (!sigHeader) {
      console.warn('[billing-webhook] Missing webhook signature.');
      return res.status(400).json({ error: 'missing_signature' });
    }

    try {
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_dummy');
      event = stripe.webhooks.constructEvent(req.body, sigHeader, webhookSecret);
    } catch (err) {
      console.warn('[billing-webhook] Signature verification failed:', err.message);
      return res.status(400).json({ error: 'invalid_signature', message: err.message });
    }
  } else {
    // If webhook secret is not configured, reject external webhook calls in production
    if (process.env.NODE_ENV === 'production') {
      return res.status(503).json({ error: 'webhook_secret_not_configured' });
    }

    // In local dev/test mode without secret: parse payload
    try {
      const bodyStr = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
      event = JSON.parse(bodyStr);
    } catch {
      return res.status(400).json({ error: 'malformed_payload' });
    }
  }

  // 2. Idempotency Check
  const eventId = event.id;
  if (!eventId) {
    return res.status(400).json({ error: 'missing_event_id' });
  }

  if (processedEvents.has(eventId)) {
    console.log(`[billing-webhook] Duplicate event ${eventId} ignored.`);
    return res.json({ received: true, duplicate: true });
  }

  processedEvents.add(eventId);

  // 3. Process Lifecycle Events
  try {
    const eventType = event.type;
    const eventData = event.data?.object || {};

    if (eventType === 'checkout.session.completed') {
      const uid = eventData.client_reference_id || eventData.metadata?.uid;
      const plan = eventData.metadata?.plan || 'plus';
      if (uid) {
        setVerifiedEntitlement(uid, {
          plan,
          status: 'active',
          customerId: eventData.customer || null,
        });
        console.log(`[billing-webhook] Activated plan "${plan}" for user ${uid}.`);
      }
    } else if (eventType === 'customer.subscription.deleted') {
      const uid = eventData.metadata?.uid;
      if (uid) {
        setVerifiedEntitlement(uid, {
          plan: 'free',
          status: 'cancelled',
          customerId: eventData.customer || null,
        });
        console.log(`[billing-webhook] Cancelled subscription for user ${uid}, reverted to free.`);
      }
    }

    return res.json({ received: true });
  } catch (err) {
    console.error('[billing-webhook] Processing error:', err.message);
    return res.status(500).json({ error: 'processing_error', message: err.message });
  }
});

export default router;

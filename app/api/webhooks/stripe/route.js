import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { setUserTier } from '../../../../lib/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

const PLAN_TIER_MAP = {
  PRO: 'PRO',
  AGENCY: 'AGENCY',
};

/**
 * POST /api/webhooks/stripe
 * Handles Stripe webhook events:
 * - checkout.session.completed → upgrade user tier
 * - customer.subscription.deleted → downgrade to FREE
 */
export async function POST(req) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const userId = session.metadata?.clerkUserId;
      const plan = session.metadata?.plan;

      if (userId && plan && PLAN_TIER_MAP[plan]) {
        await setUserTier(userId, PLAN_TIER_MAP[plan]);
        console.log(`Upgraded user ${userId} to ${plan}`);
      }
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object;
      const customer = await stripe.customers.retrieve(subscription.customer);
      const userId = customer.metadata?.clerkUserId;

      if (userId && subscription.items?.data?.length > 0) {
        const priceId = subscription.items.data[0].price.id;
        const tier =
          priceId === process.env.STRIPE_AGENCY_PRICE_ID ? 'AGENCY' :
          priceId === process.env.STRIPE_PRO_PRICE_ID    ? 'PRO'    : 'FREE';
        await setUserTier(userId, tier);
        console.log(`Updated user ${userId} to ${tier} (subscription updated)`);
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object;
      const customer = await stripe.customers.retrieve(subscription.customer);
      const userId = customer.metadata?.clerkUserId;

      if (userId) {
        await setUserTier(userId, 'FREE');
        console.log(`Downgraded user ${userId} to FREE (subscription cancelled)`);
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object;
      console.warn(`Payment failed for customer ${invoice.customer}`);
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}

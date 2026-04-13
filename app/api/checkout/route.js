import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import Stripe from 'stripe';
import { getStripeCustomerId, setStripeCustomerId, ensureUser } from '../../../lib/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

const PRICE_MAP = {
  PRO: process.env.STRIPE_PRO_PRICE_ID,
  AGENCY: process.env.STRIPE_AGENCY_PRICE_ID,
};

/**
 * POST /api/checkout
 * Creates a Stripe Checkout Session for the specified plan.
 */
export async function POST(req) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plan } = await req.json();
    const priceId = PRICE_MAP[plan];

    if (!priceId) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    await ensureUser(userId);

    // Get or create a Stripe customer
    let customerId = await getStripeCustomerId(userId);
    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: { clerkUserId: userId },
      });
      customerId = customer.id;
      await setStripeCustomerId(userId, customerId);
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${req.headers.get('origin')}/app?upgraded=true`,
      cancel_url: `${req.headers.get('origin')}/app`,
      metadata: { clerkUserId: userId, plan },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

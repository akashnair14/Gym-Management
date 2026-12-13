import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { sendPaymentReceipt } from "@/lib/notifications";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder");

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing Stripe signature or webhook secret" },
      { status: 400 }
    );
  }

  const rawBody = await req.text();

  try {
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret
    );

    switch (event.type) {
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.customer_email) {
          const amount = ((invoice.amount_paid || 0) / 100).toFixed(2);
          const currency = (invoice.currency || "usd").toUpperCase();
          await sendPaymentReceipt({
            to: invoice.customer_email,
            memberName: invoice.customer_name || "Member",
            planName:
              invoice.lines?.data?.[0]?.description || "Gym Membership",
            amountFormatted: `${currency} ${amount}`,
            paidAt: new Date(),
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        // Idempotent DB sync hook for memberships & invoices
        break;
      default:
        break;
    }

    return NextResponse.json({ received: true, type: event.type });
  } catch (err) {
    console.error("Stripe webhook verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
}

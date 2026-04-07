import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

/**
 * Clerk webhook handler.
 * Clerk sends signed events whenever a user is created, updated, or deleted.
 * We verify the signature using the CLERK_WEBHOOK_SECRET env var, then
 * upsert / delete the user in our MongoDB.
 *
 * Setup:
 *  1. In Clerk Dashboard → Webhooks, add endpoint: https://<your-domain>/api/webhooks/clerk
 *  2. Subscribe to: user.created, user.updated, user.deleted
 *  3. Copy the Signing Secret into CLERK_WEBHOOK_SECRET in .env.local
 */
export async function POST(req: NextRequest) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("Missing CLERK_WEBHOOK_SECRET");
    return NextResponse.json(
      { error: "Server misconfiguration" },
      { status: 500 }
    );
  }

  // Read raw body and headers for signature verification
  const body = await req.text();
  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json(
      { error: "Missing svix headers" },
      { status: 400 }
    );
  }

  // Verify the webhook signature
  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: any;

  try {
    evt = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    });
  } catch (err) {
    console.error("Webhook verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const eventType = evt.type;
  const data = evt.data;

  try {
    await connectToDatabase();

    if (eventType === "user.created" || eventType === "user.updated") {
      const email = data.email_addresses?.[0]?.email_address;

      await User.findOneAndUpdate(
        { clerkId: data.id },
        {
          clerkId: data.id,
          email: email ?? "",
          firstName: data.first_name ?? "",
          lastName: data.last_name ?? "",
          imageUrl: data.image_url ?? "",
        },
        { upsert: true, new: true }
      );

      console.log(`[Webhook] User ${eventType}: ${data.id}`);
    }

    if (eventType === "user.deleted") {
      await User.findOneAndDelete({ clerkId: data.id });
      console.log(`[Webhook] User deleted: ${data.id}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error: any) {
    console.error("[Webhook] DB error:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}

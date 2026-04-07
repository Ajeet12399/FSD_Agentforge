import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

/**
 * GET /api/auth/me
 *
 * Returns the current authenticated user, syncing them to MongoDB if needed.
 * Call this once on app load (e.g. in the dashboard layout) to ensure the
 * user record exists in your database — a lightweight alternative to relying
 * solely on the Clerk webhook for the initial sync.
 *
 * Response: { user, isNew }
 *   user  → the MongoDB user document
 *   isNew → true if this was the user's first time hitting this endpoint
 */
export async function GET() {
  try {
    const clerkUser = await currentUser();

    if (!clerkUser) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    await connectToDatabase();

    const email = clerkUser.emailAddresses[0]?.emailAddress ?? "";

    const existing = await User.findOne({ clerkId: clerkUser.id });

    const user = await User.findOneAndUpdate(
      { clerkId: clerkUser.id },
      {
        clerkId: clerkUser.id,
        email,
        firstName: clerkUser.firstName ?? "",
        lastName: clerkUser.lastName ?? "",
        imageUrl: clerkUser.imageUrl ?? "",
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      user: JSON.parse(JSON.stringify(user)),
      isNew: !existing,
    });
  } catch (err: any) {
    console.error("[GET /api/auth/me]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

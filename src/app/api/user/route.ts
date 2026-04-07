// import { NextRequest, NextResponse } from "next/server";
// import { getCurrentUser } from "@/lib/auth";
// import connectToDatabase from "@/lib/mongodb";
// import User from "@/models/User";

// /**
//  * GET /api/user
//  * Returns the current authenticated user's profile from MongoDB.
//  */
// export async function GET() {
//   const { user, error } = await getCurrentUser();
//   if (error) return error;

//   return NextResponse.json({ user });
// }

// /**
//  * PATCH /api/user
//  * Update the current user's profile fields (firstName, lastName, imageUrl).
//  */
// export async function PATCH(req: NextRequest) {
//   const { user, error } = await getCurrentUser();
//   if (error) return error;

//   try {
//     const body = await req.json();
//     const allowedFields = ["firstName", "lastName", "imageUrl"];
//     const updates: Record<string, string> = {};

//     for (const field of allowedFields) {
//       if (body[field] !== undefined) {
//         updates[field] = body[field];
//       }
//     }

//     await connectToDatabase();
//     const updated = await User.findByIdAndUpdate(
//       user._id,
//       { $set: updates },
//       { new: true }
//     );

//     return NextResponse.json({ user: updated });
//   } catch (err: any) {
//     console.error("[PATCH /api/user]", err);
//     return NextResponse.json({ error: err.message }, { status: 500 });
//   }
// }

import { NextResponse } from "next/server";
import { getCurrentClerkProfile } from "@/lib/auth";
import { syncUser } from "@/actions/user.actions";

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "users/sync route is working. Use POST to sync the user.",
  });
}


// export async function POST() {
//   try {
//     let clerkUser: any = null;

//     try {
//       clerkUser = await getCurrentClerkProfile();
//     } catch (err) {
//       clerkUser = null;
//     }

//     if (!clerkUser) {
//       return NextResponse.json({
//         success: true,
//         fallback: true,
//         user: {
//           clerkId: "dev_user_123",
//           email: "dev@example.com",
//           firstName: "Dev",
//           lastName: "User",
//           imageUrl: "",
//         },
//       });
//     }

//     const primaryEmail = clerkUser.emailAddresses.find(
//       (email: any) => email.id === clerkUser.primaryEmailAddressId
//     )?.emailAddress;

//     if (!primaryEmail) {
//       return NextResponse.json({
//         success: true,
//         fallback: true,
//         user: {
//           clerkId: clerkUser.id || "dev_user_123",
//           email: "dev@example.com",
//           firstName: clerkUser.firstName || "Dev",
//           lastName: clerkUser.lastName || "User",
//           imageUrl: clerkUser.imageUrl || "",
//         },
//       });
//     }

//     const user = await syncUser({
//       clerkId: clerkUser.id,
//       email: primaryEmail,
//       firstName: clerkUser.firstName || "",
//       lastName: clerkUser.lastName || "",
//       imageUrl: clerkUser.imageUrl || "",
//     });

//     return NextResponse.json({ success: true, user });
//   } catch (error) {
//     return NextResponse.json(
//       {
//         success: false,
//         error: "Failed to sync user",
//       },
//       { status: 500 }
//     );
//   }
// }

export async function POST() {
  try {
    let clerkUser = await getCurrentClerkProfile().catch(() => null);

    const fallbackUser = {
      clerkId: "dev_user_123",
      email: "dev@example.com",
      firstName: "Dev",
      lastName: "User",
      imageUrl: "",
    };

    // Always call syncUser - use fallback if no Clerk user
    const user = await syncUser(
      clerkUser 
        ? {
            clerkId: clerkUser.id,
            email: clerkUser.emailAddresses.find((e: any) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress || fallbackUser.email,
            firstName: clerkUser.firstName || fallbackUser.firstName,
            lastName: clerkUser.lastName || fallbackUser.lastName,
            imageUrl: clerkUser.imageUrl || fallbackUser.imageUrl,
          }
        : fallbackUser
    );

    return NextResponse.json({ success: true, user });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to sync user" },
      { status: 500 }
    );
  }
}
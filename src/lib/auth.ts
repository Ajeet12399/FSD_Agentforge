import { auth, currentUser } from "@clerk/nextjs/server";
import  connectToDatabase  from "@/lib/mongodb";
import User from "@/models/User";

export async function requireClerkUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  return userId;
}

export async function requireMongoUser() {
  const clerkId = await requireClerkUser();
  await connectToDatabase();

  const user = await User.findOne({ clerkId });
  if (!user) throw new Error("User not synced");

  return user;
}

export async function getCurrentMongoUser() {
  return requireMongoUser();
}

export async function getClerkProfile() {
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function getCurrentClerkProfile() {
  return getClerkProfile();
} 
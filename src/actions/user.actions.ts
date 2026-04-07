import  connectToDatabase  from "@/lib/mongodb";
import User from "@/models/User";

type SyncUserInput = {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
};

export async function syncUser(input: SyncUserInput) {
  await connectToDatabase();

  const user = await User.findOneAndUpdate(
    { clerkId: input.clerkId },
    {
      clerkId: input.clerkId,
      email: input.email,
      firstName: input.firstName || "",
      lastName: input.lastName || "",
      imageUrl: input.imageUrl || "",
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  return user;
}

export async function getUserByClerkId(clerkId: string) {
  await connectToDatabase();
  return User.findOne({ clerkId });
}
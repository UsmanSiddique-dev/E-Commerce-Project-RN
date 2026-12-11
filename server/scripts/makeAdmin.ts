import { clerkClient } from "@clerk/express";
import User from "../models/User.model.ts";
import type { IUser } from "../types/index.ts";

 const makeAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const user = await User.findOneAndUpdate(
      { email },
      {
        role: "admin",
      },
    );
    if (user) {
      await clerkClient.users.updateUserMetadata(user.clerkId as string, {
        publicMetadata: {
          role: "admin",
        },
      });
    }
  } catch (error:any) {
    console.log("Admin Promotion failed",error.message)
  }
};
export default makeAdmin;

import { apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import dbConnect from "@/lib/mongodb";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import bcrypt from "bcrypt";

/**
 * PRODUCTION-GRADE PASSWORD RESET
 * Finalizes the credential recovery flow by verifying OTP and updating storage.
 */

export const POST = withCatch(async (req: Request) => {
  await dbConnect();
  const { email, otp, newPassword } = await req.json();

  if (!email || !otp || !newPassword) {
    return apiError("Required fields missing (Email, Verification Code, New Password)", 400);
  }

  if (newPassword.length < 6) {
    return apiError("Password must be at least 6 characters for security compliance.", 400);
  }

  const normalizedEmail = email.toLowerCase().trim();

  // 1. Identify User
  let user = await Student.findOne({ email: normalizedEmail });
  if (!user) user = await Teacher.findOne({ email: normalizedEmail });

  if (!user) return apiError("Identity verification failed. Account not found.", 404);

  // 2. Security Check: OTP Match & Expiry
  if (!user.resetOtp || user.resetOtp !== otp.trim()) {
    return apiError("The verification code is incorrect or has already been used.", 400);
  }

  if (!user.resetOtpExpiry || new Date() > new Date(user.resetOtpExpiry)) {
    return apiError("Verification code has expired. Please initiate a new recovery request.", 400);
  }

  // 3. Persistence: Hash and Atomic Update
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  user.password = hashedPassword;
  user.resetOtp = null; // Clear token after successful use
  user.resetOtpExpiry = null;
  await user.save();

  return apiSuccess({ message: "Security credentials updated successfully. Please login with your new password." });
});

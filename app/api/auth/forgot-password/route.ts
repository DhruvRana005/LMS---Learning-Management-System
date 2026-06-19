import { apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import dbConnect from "@/lib/mongodb";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import { Resend } from "resend";

/**
 * PRODUCTION-GRADE FORGOT PASSWORD
 * Implements OTP generation and transactional email dispatch via Resend.
 */

export const POST = withCatch(async (req: Request) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return apiError("Email service not configured. Please add RESEND_API_KEY to environment.", 500);

  const resend = new Resend(apiKey);

  await dbConnect();
  const { email } = await req.json();
  
  if (!email) return apiError("Identity email is required for recovery.", 400);

  const normalizedEmail = email.toLowerCase().trim();

  // 1. Identify User (Student or Teacher)
  let user = await Student.findOne({ email: normalizedEmail });
  if (!user) user = await Teacher.findOne({ email: normalizedEmail });

  if (!user) return apiError("No account found with this identity.", 404);

  // 2. Generate Secure 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10-minute validity

  user.resetOtp = otp;
  user.resetOtpExpiry = expiry;
  await user.save();

  // 3. Dispatch Transactional Email
  const { error } = await resend.emails.send({
    from: "LMS Security <onboarding@resend.dev>",
    to: [normalizedEmail],
    subject: "Security: Your Access Verification Code",
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; color: #111; border: 1px solid #e5e7eb; border-radius: 24px;">
        <h2 style="font-size: 24px; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 8px;">Reset your password</h2>
        <p style="color: #6b7280; font-size: 16px; margin-bottom: 32px;">Use the verification code below to securely reset your account credentials.</p>
        
        <div style="background-color: #f9fafb; padding: 32px; border-radius: 16px; text-align: center; margin-bottom: 32px;">
          <span style="font-family: monospace; font-size: 48px; font-weight: 800; letter-spacing: 0.25em; color: #4f46e5;">${otp}</span>
        </div>
        
        <p style="font-size: 14px; color: #9ca3af; line-height: 1.5;">
          This code will expire in 10 minutes. If you did not request this, please ignore this email.
        </p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;" />
        
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-weight: 700; font-size: 14px; color: #111;">LMS Architectural Hub</span>
        </div>
      </div>
    `,
  });

  if (error) {
    console.error("[EMAIL_DISPATCH_FAIL]:", error);
    return apiError("Could not dispatch recovery email. Please try again later.", 500);
  }

  return apiSuccess({ message: "Verification code dispatched successfully." });
});

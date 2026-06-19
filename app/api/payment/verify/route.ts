import { apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import Student from "@/models/Student";
import Course from "@/models/Course";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sendEmail } from "@/lib/nodemailer";

/**
 * PRODUCTION-GRADE PAYMENT VERIFICATION
 * Standardized signature verification, atomic enrollment, and transactional email automation.
 */

export const POST = withCatch(async (req: Request) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseIds } = await req.json();

  // 1. Check if SMTP configuration is present
  const smtpConfigured = !!(process.env.SMTP_USER && process.env.SMTP_PASS);
  
  // 1. Verify Payment Signature
  const secret = process.env.RAZORPAY_KEY_SECRET || "";
  if (!secret) return apiError("Razorpay secret not configured on server", 500);

  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
  const generatedSignature = hmac.digest("hex");

  if (generatedSignature !== razorpay_signature) {
    return apiError("Payment verification failed. Invalid signature integrity.", 400);
  }

  // 2. Perform Atomic Enrollment
  await dbConnect();
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.email) {
    return apiError("Unauthorized. Student identity required for enrollment.", 401);
  }

  const email = session.user.email.toLowerCase().trim();
  const student = await Student.findOne({ email });

  if (!student) return apiError("Student record not found in system registry.", 404);
  if (!courseIds || !Array.isArray(courseIds)) return apiError("No track IDs identified for activation.", 400);

  // Prepare enrollment bundle
  const newEntries = courseIds.map((id: string) => ({
    courseId: id,
    enrolledAt: new Date(),
  }));

  let updatedEnrollments = (student.enrolledCourses || []).map((e: any) => {
    if (typeof e === "string") {
      return { courseId: e, enrolledAt: new Date() };
    }
    return {
      courseId: e.courseId,
      enrolledAt: e.enrolledAt || new Date()
    };
  });
  
  newEntries.forEach((newEntry: any) => {
    const index = updatedEnrollments.findIndex((e: any) => e.courseId === newEntry.courseId);

    if (index !== -1) {
      updatedEnrollments[index] = newEntry; // Refresh expiry
    } else {
      updatedEnrollments.push(newEntry);
    }
  });

  student.enrolledCourses = updatedEnrollments;
  await student.save();

  // 3. Automated Enrollment Notification (Background process)
  try {
    const purchasedCourses = await Course.find({ _id: { $in: courseIds } }).lean();
    const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

    if (smtpConfigured) {
      await sendEmail({
        to: email,
        subject: "Access Activated: Welcome to the Workspace!",
        html: `
          <div style="font-family: 'Inter', -apple-system, blinkmacsystemfont, 'segoe ui', roboto, oxygen, ubuntu, cantarell, 'fira sans', 'droid sans', 'helvetica neue', sans-serif; max-width: 600px; margin: 0 auto; padding: 60px 40px; color: #111; border: 1px solid #f3f4f6; border-radius: 40px; background: #fff; box-shadow: 0 40px 100px -20px rgba(0,0,0,0.05);">
            <div style="margin-bottom: 48px;">
              <span style="background: #4f46e5; color: #fff; padding: 8px 16px; border-radius: 100px; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.15em;">Secure Activation</span>
            </div>
            
            <h1 style="font-size: 48px; font-weight: 900; letter-spacing: -0.06em; margin-bottom: 24px; line-height: 1; color: #000;">Your Workspace is <span style="color: #4f46e5;">Active.</span></h1>
            <p style="font-size: 20px; color: #4b5563; margin-bottom: 48px; font-weight: 500; line-height: 1.5; tracking: -0.01em;">Your professional enrollment has been verified. You now have full access to the high-end technical curriculum.</p>
            
            <div style="background: #f8fafc; border-radius: 32px; padding: 40px; border: 1px solid #f1f5f9; margin-bottom: 48px;">
              <h3 style="margin-top: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: #94a3b8; font-weight: 900; margin-bottom: 24px;">Activated Modules</h3>
              <ul style="list-style: none; padding: 0; margin: 0; font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1.4;">
                ${purchasedCourses.map(c => `<li style="margin-bottom: 12px; display: flex; align-items: center;"><span style="color: #4f46e5; margin-right: 12px;">→</span> ${c.title}</li>`).join('')}
              </ul>
            </div>
  
            <div style="margin-bottom: 56px; border-left: 4px solid #4f46e5; padding-left: 24px;">
              <p style="font-size: 16px; color: #334155; margin-bottom: 8px; font-weight: 700;">Deployment Policy</p>
              <p style="font-size: 14px; color: #64748b; margin: 0; line-height: 1.6;">You have been granted <strong>unlimited access</strong> to the professional curriculum. Notes, live sessions, and practical labs are now unlocked in your dashboard.</p>
            </div>
  
            <a href="${appUrl}/student/my-courses" style="display: block; text-align: center; background: #000; color: #fff; padding: 28px; border-radius: 20px; text-decoration: none; font-weight: 900; font-size: 13px; text-transform: uppercase; letter-spacing: 0.15em; box-shadow: 0 20px 40px -10px rgba(79,70,229,0.3);">Enter Learning Hub</a>
            
            <p style="margin-top: 48px; font-size: 11px; color: #94a3b8; text-align: center; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 700;">© 2026 ArchitectCurator • Elite Engineering tracks</p>
          </div>
        `
      });
    }
  } catch (emailErr) {
    console.error("[EMAIL_FAIL]: non-blocking email error:", emailErr);
  }

  return apiSuccess({ message: "Payment verified and enrollment confirmed" });
});

import { apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import Razorpay from "razorpay";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * PRODUCTION-GRADE PAYMENT ORDER GENERATION
 * Implements lazy SDK initialization to prevent build-time crashes and standardizes validation logic.
 */
export const POST = withCatch(async (req: Request) => {
  // 1. Session Verification
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return apiError("Unauthorized. Student identity required for transaction.", 401);
  }

  const { amount, currency = "INR" } = await req.json();

  if (!amount || amount <= 0) {
    return apiError("Invalid transaction amount identified.", 400);
  }

  // 2. Lazy SDK Initialization (Prevents build-time failures)
  const key_id = process.env.RAZORPAY_KEY_ID || "";
  const key_secret = process.env.RAZORPAY_KEY_SECRET || "";

  if (!key_id || !key_secret) {
    return apiError("Payment gateway not configured: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set in environment variables.", 500);
  }

  const razorpay = new Razorpay({ key_id, key_secret });

  // 3. Create Order
  const options = {
    amount: Math.round(amount * 100), // Razorpay expects amount in paise
    currency: currency,
    receipt: `receipt_${Date.now()}`,
  };

  const order = await razorpay.orders.create(options);

  return apiSuccess({
    id: order.id,
    currency: order.currency,
    amount: order.amount,
  }, 201);
});

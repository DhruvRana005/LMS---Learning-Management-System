import { apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import dbConnect from "@/lib/mongodb";
import Course from "@/models/Course";

/**
 * PUBLIC COURSE CATALOG API
 * Optimized for performance and standardized for the marketplace frontend.
 */

// GET: Fetch all active courses
export const GET = withCatch(async () => {
  await dbConnect();
  
  // Fetch courses with lean() for performance and only essential public fields
  const courses = await Course.find({})
    .sort({ createdAt: -1 })
    .select('title instructor price category image description rating students')
    .lean();

  return apiSuccess(courses);
});

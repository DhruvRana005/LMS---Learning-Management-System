import { validateSession, apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import Teacher from "@/models/Teacher";
import Course from "@/models/Course";

/**
 * PRODUCTION-GRADE TEACHER REGISTRY
 * Enhanced to resolve assigned course titles for administrative visibility.
 */

export const GET = withCatch(async () => {
  // 1. RBAC Check
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  // 2. Parallel Fetching (Teachers and courses for name resolution)
  const [teachers, courses] = await Promise.all([
    Teacher.find({}, '-password -resetOtp -resetOtpExpiry').sort({ createdAt: -1 }).lean(),
    Course.find({}, 'title _id').lean()
  ]);

  // 3. Create mapping for faster lookup
  const courseMap = courses.reduce((acc: any, c: any) => {
    acc[c._id.toString()] = c.title;
    return acc;
  }, {});

  // 4. Enrich teacher data with resolved Course Titles
  const richTeachers = teachers.map((t: any) => ({
    ...t,
    assignedCourseTitle: t.assignedCourseId ? (courseMap[t.assignedCourseId] || "Unknown Module") : "Not Assigned"
  }));

  return apiSuccess(richTeachers);
});

export const DELETE = withCatch(async (req: Request) => {
  // 1. RBAC Check
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  // 2. Parse ID from query
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) return apiError("Instructor ID is required", 400);

  // 3. System Removal
  const deletedTeacher = await Teacher.findByIdAndDelete(id);

  if (!deletedTeacher) {
    return apiError("Instructor record not found", 404);
  }

  return apiSuccess({ message: "Instructor account successfully purged from system" });
});

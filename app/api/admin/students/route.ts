import { validateSession, apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import Student from "@/models/Student";
import Course from "@/models/Course";

/**
 * PRODUCTION-GRADE STUDENT REGISTRY
 * Standardized data fetching with course name resolution.
 */

export const GET = withCatch(async () => {
  // 1. RBAC Check
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  // 2. Parallel Data Fetching (Lean for performance)
  const [students, courses] = await Promise.all([
    Student.find({}, 'name email enrolledCourses').lean(),
    Course.find({}, 'title _id').lean()
  ]);
  
  // 3. Optimized Course Mapping
  const courseNameMap = courses.reduce((acc: any, c: any) => {
    acc[c._id.toString()] = c.title;
    return acc;
  }, {});

  // 4. Data Transformation
  const studentList = students.map((s: any) => ({
    _id: s._id,
    name: s.name,
    email: s.email,
    courseNames: s.enrolledCourses?.map((e: any) => {
      const id = typeof e === "string" ? e : e.courseId;
      return courseNameMap[id] || id; // Fallback to ID/Title if not found
    }) || []
  }));

  return apiSuccess(studentList);
});

export const DELETE = withCatch(async (req: Request) => {
  // 1. RBAC Check
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  // 2. Parse ID from query
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) return apiError("Student ID is required", 400);

  // 3. System Removal
  const deletedStudent = await Student.findByIdAndDelete(id);

  if (!deletedStudent) {
    return apiError("Student record not found", 404);
  }

  return apiSuccess({ message: "Student account successfully purged from system" });
});

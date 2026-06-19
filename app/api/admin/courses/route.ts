import { validateSession, apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import Course from "@/models/Course";

/**
 * PRODUCTION-GRADE COURSE CRUD
 * Implements strict RBAC and standardized response cycles.
 */

// GET ALL COURSES
export const GET = withCatch(async () => {
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  const courses = await Course.find({}).sort({ createdAt: -1 }).lean();
  return apiSuccess(courses);
});

// CREATE NEW COURSE
export const POST = withCatch(async (req: Request) => {
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  const body = await req.json();
  
  // Basic Validation
  if (!body.title || !body.price || !body.instructor) {
    return apiError("Required fields missing: title, price, and instructor are mandatory.");
  }

  const newCourse = await Course.create(body);
  return apiSuccess(newCourse, 201);
});

// UPDATE COURSE
export const PUT = withCatch(async (req: Request) => {
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  const body = await req.json();
  if (!body._id) return apiError("Course ID is required for updates", 400);

  const updatedCourse = await Course.findByIdAndUpdate(body._id, body, { new: true, runValidators: true });
  if (!updatedCourse) return apiError("Course not found", 404);

  return apiSuccess(updatedCourse);
});

// DELETE COURSE
export const DELETE = withCatch(async (req: Request) => {
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) return apiError("Course ID is required for deletion", 400);

  const deletedCourse = await Course.findByIdAndDelete(id);
  if (!deletedCourse) return apiError("Course not found or already deleted", 404);

  return apiSuccess({ message: "Track successfully removed from catalog" });
});

import { apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import dbConnect from "@/lib/mongodb";
import Course from "@/models/Course";
import Teacher from "@/models/Teacher";
import Student from "@/models/Student";
import mongoose from "mongoose";

export const GET = withCatch(async (req: Request, { params }: { params: Promise<{ email: string }> }) => {
  const db = await dbConnect();
  const resolvedParams = await params;
  const emailDecoded = decodeURIComponent(resolvedParams.email);

  const dbConn = mongoose.connection.db;
  if (!dbConn) {
    return apiError("Database connection is not fully initialized.", 500);
  }

  // Use raw collection to avoid any model caching issues
  const teacherRaw = await dbConn
    .collection('teachers')
    .findOne({ email: emailDecoded });

  if (!teacherRaw) {
    return apiSuccess([]);
  }

  let courseRaw = null;

  // Strategy 1: by assignedCourseId (raw ObjectId lookup)
  if (teacherRaw.assignedCourseId) {
    try {
      const oid = new mongoose.Types.ObjectId(teacherRaw.assignedCourseId);
      courseRaw = await dbConn
        .collection('courses')
        .findOne({ _id: oid });
    } catch (_) {}
  }

  // Strategy 2: by instructor name (case-insensitive)
  if (!courseRaw && teacherRaw.name) {
    courseRaw = await dbConn
      .collection('courses')
      .findOne({ instructor: { $regex: new RegExp(teacherRaw.name.trim(), 'i') } });
  }

  // Strategy 3: first available course
  if (!courseRaw) {
    courseRaw = await dbConn
      .collection('courses')
      .findOne({});
  }

  if (!courseRaw) {
    return apiSuccess([]);
  }

  const courseIdStr = courseRaw._id.toString();

  const realCount = await dbConn
    .collection('students')
    .countDocuments({
      $or: [
        { "enrolledCourses.courseId": courseIdStr },
        { "enrolledCourses": courseIdStr }
      ]
    });

  return apiSuccess([{ ...courseRaw, _id: courseIdStr, realStudentsCount: realCount }]);
});

import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Student from "@/models/Student";
import Course from "@/models/Course";

export async function GET() {
  await dbConnect();
  const students = await Student.find({}).lean();
  const courses = await Course.find({}).lean();
  
  return NextResponse.json({
    database: "Current Active DB",
    studentCount: students.length,
    courseCount: courses.length,
    sampleStudents: students.map(s => ({ email: s.email, enrollmentCount: s.enrolledCourses?.length })),
    sampleCourseIds: courses.map(c => c._id.toString())
  });
}

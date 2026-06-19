import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Teacher from "@/models/Teacher";
import Course from "@/models/Course";

export async function GET(req: Request) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');
    
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }
    
    const teacher = await Teacher.findOne({ email: decodeURIComponent(email) });
    const allCourses = await Course.find({}).select('_id title instructor');
    
    return NextResponse.json({ 
      teacher: teacher ? {
        name: teacher.name,
        email: teacher.email,
        assignedCourseId: teacher.assignedCourseId
      } : null,
      allCourses: allCourses.map(c => ({
        _id: c._id.toString(),
        title: c.title,
        instructor: c.instructor
      }))
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

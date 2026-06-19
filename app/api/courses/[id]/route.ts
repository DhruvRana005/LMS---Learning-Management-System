import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Course from "@/models/Course";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET: Fetch a single course by ID
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    const course = await Course.findById(resolvedParams.id);
    
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    
    return NextResponse.json(course, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT: Update a course by ID (Protected for Teachers)
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);
    
    if (!session || (session.user as any).role !== 'teacher') {
      return NextResponse.json({ error: "Unauthorized. Teachers only." }, { status: 403 });
    }

    const resolvedParams = await params;
    const course = await Course.findById(resolvedParams.id);

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Strict ownership check: instructor name must match session user name
    if (course.instructor !== session.user?.name) {
      return NextResponse.json({ error: "Unauthorized. You do not own this course." }, { status: 403 });
    }

    const body = await req.json();
    
    // Only allow specific fields to be updated via this endpoint for safety
    const { zoomLink, pdfNoteUrl, isLiveActive, liveSchedule } = body;
    
    const updatedCourse = await Course.findByIdAndUpdate(
      resolvedParams.id,
      { $set: { zoomLink, pdfNoteUrl, isLiveActive, liveSchedule } },
      { new: true, runValidators: true }
    );

    return NextResponse.json(updatedCourse, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Remove a course by ID
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    const deletedCourse = await Course.findByIdAndDelete(resolvedParams.id);

    if (!deletedCourse) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Course deleted successfully" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongodb";
import Student from "@/models/Student";
import Course from "@/models/Course";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);

    if (!session || !session.user || (session.user as any).role !== 'student' || !session.user.email) {
      return NextResponse.json({ success: false, error: "Unauthorized. Students only." }, { status: 403 });
    }

    const normalizedEmail = session.user.email.toLowerCase().trim();
    console.log(`[ENROLL] Processing enrollment for: ${normalizedEmail}`);

    const { courseIds, courseTitles }: { courseIds?: string[], courseTitles?: string[] } = await req.json();

    if ((!courseIds || !Array.isArray(courseIds)) && (!courseTitles || !Array.isArray(courseTitles))) {
      return NextResponse.json({ success: false, error: "Invalid registration data" }, { status: 400 });
    }

    // Resolve IDs from titles if necessary (Self-Healing)
    const finalCourseIds = new Set<string>(courseIds || []);
    
    if (courseTitles && courseTitles.length > 0) {
      console.log(`[ENROLL] Resolving ${courseTitles.length} titles to IDs...`);
      const matchedCourses = await Course.find({ 
        title: { $in: courseTitles.map((t: string) => new RegExp(`^${t.trim()}$`, 'i')) } 
      }, '_id');
      
      matchedCourses.forEach((c: any) => finalCourseIds.add(c._id.toString()));
    }

    if (finalCourseIds.size === 0) {
       return NextResponse.json({ success: false, error: "No valid tracks identified for enrollment" }, { status: 400 });
    }

    // SELF-HEALING: Try finding the student with case-insensitive regex if needed
    let student = await Student.findOne({ email: normalizedEmail });
    
    if (!student) {
      console.log(`[ENROLL] Direct match failed. Searching case-insensitively for: ${normalizedEmail}`);
      student = await Student.findOne({ email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') } });
      
      if (student) {
        console.log(`[ENROLL] SELF-HEALED: Found student with casing mismatch. Normalizing to: ${normalizedEmail}`);
        student.email = normalizedEmail; // Migrate to lowercase
        await student.save();
      }
    }

    if (!student) {
      console.log(`[ENROLL] FAILED: Student profile not found for ${normalizedEmail}`);
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    // Prepare new enrollment objects
    const newEnrollments = Array.from(finalCourseIds).map(id => ({
      courseId: id,
      enrolledAt: new Date()
    }));

    // Logic for re-purchase: Update existing enrollment timestamp if it exists, otherwise add new
    let updatedEnrollments = [...(student.enrolledCourses || [])];
    
    newEnrollments.forEach(newEntry => {
      const index = updatedEnrollments.findIndex((e: any) => {
        const eId = typeof e === 'string' ? e : e.courseId;
        return eId === newEntry.courseId;
      });

      if (index !== -1) {
        // Update existing
        updatedEnrollments[index] = newEntry;
      } else {
        // Add new
        updatedEnrollments.push(newEntry);
      }
    });

    student.enrolledCourses = updatedEnrollments;
    await student.save();

    const updatedStudent = student;

    console.log(`[ENROLL] SUCCESS: Enrolled ${finalCourseIds.size} tracks to ${normalizedEmail}`);

    return NextResponse.json({ 
      success: true,
      data: {
        message: "Successfully enrolled", 
        enrolledCount: updatedStudent.enrolledCourses.length,
        trackIds: Array.from(finalCourseIds)
      }
    }, { status: 200 });
  } catch (error: any) {
    console.error("Enrollment error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

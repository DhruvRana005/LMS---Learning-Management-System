import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from "@/lib/mongodb";
import Course from "@/models/Course";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (role !== 'teacher' && role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await dbConnect();
    const resolvedParams = await params;
    const { zoomLink, pdfNoteUrl, isLiveActive } = await req.json();

    const updateData: any = {};
    if (zoomLink !== undefined) updateData.zoomLink = zoomLink;
    if (pdfNoteUrl !== undefined) updateData.pdfNoteUrl = pdfNoteUrl;
    if (isLiveActive !== undefined) updateData.isLiveActive = isLiveActive;

    const course = await Course.findByIdAndUpdate(
      resolvedParams.id, 
      { $set: updateData },
      { new: true }
    );

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, course });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

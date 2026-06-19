import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Teacher from "@/models/Teacher";

export async function GET() {
  try {
    await dbConnect();
    const teachers = await Teacher.find({});
    return NextResponse.json({ teachers }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

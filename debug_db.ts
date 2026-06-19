import dbConnect from "./lib/mongodb";
import Teacher from "./models/Teacher";
import Course from "./models/Course";
import Student from "./models/Student";

async function debug() {
  await dbConnect();
  
  const teachers = await Teacher.find({}).lean();
  console.log("=== TEACHERS ===");
  console.log(JSON.stringify(teachers, null, 2));

  const courses = await Course.find({}).lean();
  console.log("\n=== COURSES ===");
  console.log(JSON.stringify(courses, null, 2));

  const sampleStudent = await Student.findOne({ email: "dhruvrana199@gmail.com" }).lean();
  console.log("\n=== SAMPLE STUDENT (dhruvrana199) ===");
  console.log(JSON.stringify(sampleStudent, null, 2));

  process.exit(0);
}

debug();

import { apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import dbConnect from "@/lib/mongodb";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import bcrypt from "bcrypt";

/**
 * PRODUCTION-GRADE UNIFIED SIGNUP
 * Handles registry creation for both students and teachers with cross-role validation.
 */

export const POST = withCatch(async (req: Request) => {
  await dbConnect();
  let { name, email, password, role, assignedCourseId } = await req.json();
  
  if (!email || !password || !name) {
    return apiError("Missing mandatory identity fields (name, email, password)", 400);
  }

  const normalizedEmail = email.toLowerCase().trim();
  
  // 1. Role-Based Constraint Validation
  if (role === 'teacher' && !assignedCourseId) {
    return apiError("Teacher accounts must be mapped to an assigned course module.", 400);
  }

  // 2. Cross-Role Duplicate Check
  const [existingStudent, existingTeacher] = await Promise.all([
    Student.findOne({ email: normalizedEmail }).lean(),
    Teacher.findOne({ email: normalizedEmail }).lean()
  ]);

  if (existingStudent || existingTeacher) {
    if (existingStudent && role === 'teacher') {
      return apiError("This email is already registered as a Student. Please login using the Student workspace.", 400);
    }
    if (existingTeacher && role === 'student') {
      return apiError("This email is already registered as a Teacher. Please login using the Teacher workspace.", 400);
    }
    return apiError("An account with this email already exists in our system.", 400);
  }

  // 3. Security Hashing
  const hashedPassword = await bcrypt.hash(password, 12); // Production-grade cost factor

  // 4. Persistence
  let user;
  if (role === 'teacher') {
    user = await Teacher.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "teacher",
      assignedCourseId
    });
  } else {
    user = await Student.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "student"
    });
  }

  // 5. Standardized Success Logic
  return apiSuccess({ 
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role
  }, 201);
});

import { validateSession, apiSuccess, apiError, withCatch } from "@/lib/apiHelper";
import Student from "@/models/Student";
import Teacher from "@/models/Teacher";
import Course from "@/models/Course";

export const GET = withCatch(async () => {
  // 1. Production Security Check
  const ctx = await validateSession(["admin"]);
  if (ctx.error) return apiError(ctx.error, ctx.status);

  // 2. Optimized Data Aggregation
  const [studentCount, teacherCount, courseCount, students, courses] = await Promise.all([
    Student.countDocuments(),
    Teacher.countDocuments(),
    Course.countDocuments(),
    Student.find({}, 'enrolledCourses').lean(),
    Course.find({}, 'price _id title').lean(),
  ]);

  // 3. Robust Revenue Calculation Logic
  const coursePriceMap = courses.reduce((acc: any, c: any) => {
    // Robust price cleaning: handles currency symbols and formatting
    const cleanedPrice = c.price.replace(/[^\d.]/g, "");
    acc[c._id.toString()] = parseFloat(cleanedPrice) || 0;
    return acc;
  }, {});

  let totalRevenue = 0;
  
  students.forEach((s: any) => {
    if (s.enrolledCourses) {
      s.enrolledCourses.forEach((e: any) => {
        const cId = typeof e === "string" ? e : e.courseId;
        const price = coursePriceMap[cId];
        if (price !== undefined) {
          totalRevenue += price;
        }
      });
    }
  });

  // 4. Standardized Production Response
  return apiSuccess({
    students: studentCount,
    teachers: teacherCount,
    courses: courseCount,
    revenue: Math.round(totalRevenue)
  });
});

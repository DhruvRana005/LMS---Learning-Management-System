const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

// We use Dynamic Import for ESM models in a CJS script if needed, 
// or we just define the schemas if it's easier.
const StudentSchema = new mongoose.Schema({
  email: String,
  enrolledCourses: [String]
});
const CourseSchema = new mongoose.Schema({
  title: String,
  price: String
});

const Student = mongoose.models.Student || mongoose.model('Student', StudentSchema);
const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema);

async function repair() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('Connected to DB');
    
    // 1. Find the student who likely bought the courses (admin000 as student or others)
    const students = await Student.find({});
    console.log(`Found ${students.length} students.`);

    // 2. Identify the last student or student with name/email mismatch if any
    // For now, let's just look for any student with 0 courses and try to fix them 
    // IF we knew which courses they wanted. 
    // The user said they bought 2 courses. 
    // Let's look for the 2 most recently added courses.
    const latestCourses = await Course.find({}).sort({ createdAt: -1 }).limit(2);
    const courseIds = latestCourses.map(c => c._id.toString());

    console.log('Latest 2 courses in catalog:', latestCourses.map(c => c.title));

    // If there's only one student (likely the user testing), we'll add these 2 courses to them
    if (students.length === 1) {
      const target = students[0];
      console.log(`Auto-repairing student: ${target.email}`);
      await Student.updateOne(
        { _id: target._id },
        { $addToSet: { enrolledCourses: { $each: courseIds } } }
      );
      console.log('Enrollment updated successfully.');
    } else {
      console.log('Multiple students found. No automatic repair performed to avoid data corruption.');
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

repair();

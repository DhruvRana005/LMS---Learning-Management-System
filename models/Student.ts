import mongoose, { Schema, model, models } from 'mongoose';

const EnrolledCourseSchema = new Schema({
  courseId: { type: String, required: true },
  enrolledAt: { type: Date, default: Date.now },
}, { _id: false });

const StudentSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
  },
  role: {
    type: String,
    default: 'student',
  },
  enrolledCourses: [EnrolledCourseSchema],
  resetOtp: { type: String, default: null },
  resetOtpExpiry: { type: Date, default: null },
}, {
  timestamps: true,
});

StudentSchema.index({ 'enrolledCourses.courseId': 1 });

const Student = models.Student || model('Student', StudentSchema);

export default Student;

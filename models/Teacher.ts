import mongoose, { Schema } from 'mongoose';

const TeacherSchema = new Schema({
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
    default: 'teacher',
  },
  assignedCourseId: {
    type: String,
    default: null,
  },
  resetOtp: { type: String, default: null },
  resetOtpExpiry: { type: Date, default: null },
}, {
  timestamps: true,
});

TeacherSchema.index({ email: 1 });

const Teacher = mongoose.models.Teacher || mongoose.model('Teacher', TeacherSchema);

export default Teacher;

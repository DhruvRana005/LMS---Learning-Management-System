import mongoose, { Schema, model, models } from 'mongoose';

const CourseSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Please provide a course title'],
    trim: true,
  },
  instructor: {
    type: String,
    required: [true, 'Please provide an instructor name'],
  },
  price: {
    type: String,
    required: [true, 'Please provide a price'],
  },
  category: {
    type: String,
    required: [true, 'Please provide a category'],
    enum: ['Engineering', 'AI & Data', 'Cloud', 'Security', 'Infrastructure', 'Leadership'],
  },
  image: {
    type: String,
    required: [true, 'Please provide an image URL'],
  },
  description: {
    type: String,
    default: 'Deep-dive specialization designed by industry veterans to transform you from practitioner to architect.',
  },
  rating: {
    type: Number,
    default: 4.5,
  },
  students: {
    type: String,
    default: '0',
  },
  zoomLink: {
    type: String,
    default: '',
  },
  pdfNoteUrl: {
    type: String,
    default: '',
  },
  isLiveActive: {
    type: Boolean,
    default: false,
  },
  liveSchedule: {
    type: String,
    default: '', // Placeholder for '11 AM - 12 PM' etc.
  },
}, {
  timestamps: true,
});

const Course = models.Course || model('Course', CourseSchema);

CourseSchema.index({ instructor: 1 });

export default Course;

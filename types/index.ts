export interface Course {
  _id: string;
  title: string;
  instructor: string;
  price: string;
  rating: number;
  students: string;
  category: string;
  image: string;
  zoomLink?: string;
  pdfNoteUrl?: string;
  isLiveActive?: boolean;
  liveSchedule?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  realStudentsCount?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
  image?: string;
}

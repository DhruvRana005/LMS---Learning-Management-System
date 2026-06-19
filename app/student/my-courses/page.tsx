'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CourseCard } from '@/components/course/CourseCard';
import { Course } from '@/types';

export default function MyCoursesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    async function fetchMyCourses() {
      try {
        const res = await fetch('/api/student/my-courses');
        const result = await res.json();
        
        if (result.success) {
          const data = result.data;
          setCourses(Array.isArray(data) ? data : []);
          
          // SYNC LOGIC: If DB has fewer courses than localStorage, attempt a sync
          const localStored = JSON.parse(localStorage.getItem('boughtCourses') || '[]');
          const validIds = localStored.filter((id: string) => id && id.length > 5);
          
          if (validIds.length > (data?.length || 0)) {
             console.log(`[SYNC] Harmonizing ${validIds.length} tracks to DB for session: ${session?.user?.email}`);
             const enrollRes = await fetch('/api/student/enroll', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ courseIds: validIds })
             });
             
             if (enrollRes.ok) {
                // Re-fetch after successful sync to ensure data is production-state
                const resSync = await fetch('/api/student/my-courses');
                const resultSync = await resSync.json();
                if (resultSync.success) setCourses(resultSync.data);
             }
          }
        } else {
          console.error('API Handshake Error:', result.error);
          setCourses([]);
        }
      } catch (err) {
        console.error('Failed to fetch enrolled courses', err);
      } finally {
        setLoading(false);
      }
    }

    if (session) {
      fetchMyCourses();
    }
  }, [session]);

  if (status === 'loading' || loading) {
    return <div className="min-h-screen flex items-center justify-center font-headline font-black text-2xl uppercase tracking-tighter">Initializing Learning Hub...</div>;
  }

  const role = (session?.user as any)?.role;
  if (status === 'authenticated' && role !== 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-8">
        <div className="max-w-md w-full bg-red-50 border border-red-100 p-12 rounded-[3.5rem] text-center shadow-2xl shadow-red-100/50">
          <span className="material-symbols-outlined text-6xl text-red-500 mb-8 font-black">lock</span>
          <h1 className="font-headline text-4xl font-black text-red-600 tracking-tight mb-4 uppercase">Access Denied</h1>
          <p className="text-red-900/60 font-bold text-xs uppercase tracking-widest leading-loose mb-8">
            {role === 'admin'
              ? 'Admin accounts cannot access the student portal. Please use the admin panel.'
              : 'This portal is reserved for student accounts only. Please use the teacher dashboard.'}
          </p>
          <button
            onClick={() => router.push(role === 'admin' ? '/admin' : '/teacher/dashboard')}
            className="px-8 py-3 bg-red-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-red-700 transition-all"
          >
            {role === 'admin' ? 'Go to Admin Panel' : 'Go to Teacher Dashboard'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="bg-white text-black font-body selection:bg-indigo-600 selection:text-white">
      <Navbar />

      <div className="pt-32 pb-24 px-8 max-w-screen-2xl mx-auto min-h-[70vh]">
        <header className="mb-20">
          <span className="inline-block px-4 py-1.5 mb-6 text-[10px] font-black tracking-[0.2em] uppercase bg-indigo-600 text-white rounded-full">
            Your Architectural Registry
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter leading-none mb-8 uppercase">
            My <span className="text-black/20">Enrolled</span> Tracks.
          </h1>
          <p className="text-xl text-black/60 max-w-2xl leading-relaxed font-bold tracking-tight">
            Manage your progress across all specialized specializations. Join live sessions and access your technical notes below.
          </p>
        </header>

        {courses.length === 0 ? (
          <div className="py-32 text-center bg-gray-50 rounded-[3rem] border border-black/5 border-dashed">
            <span className="material-symbols-outlined text-8xl text-black/5 mb-6">school</span>
            <p className="text-black/40 font-black uppercase tracking-widest text-sm mb-8">You haven't enrolled in any tracks yet.</p>
            <button 
              onClick={() => router.push('/courses')}
              className="px-10 py-4 bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-zinc-800 transition-all active:scale-95"
            >
              Explore Course Catalog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {courses.map((course) => (
              <CourseCard 
                key={course._id} 
                course={course}
                isEnrolled={true}
                isLiveEnabled={course.isLiveActive}
              />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}

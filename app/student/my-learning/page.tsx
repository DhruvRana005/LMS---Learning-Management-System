'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function MyLearningPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    async function fetchLearningTracks() {
      try {
        const res = await fetch('/api/student/my-courses');
        const result = await res.json();
        if (result.success) {
          setCourses(result.data || []);
        }
      } catch (err) {
        console.error('Failed to resolve learning tracks', err);
      } finally {
        setLoading(false);
      }
    }

    if (session) {
      fetchLearningTracks();
    }
  }, [session]);

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-black animate-pulse">Accessing Vault...</p>
        </div>
      </div>
    );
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
    <main className="bg-white text-black min-h-screen selection:bg-indigo-600 selection:text-white">
      <Navbar />

      <div className="max-w-7xl mx-auto pt-32 pb-24 px-8">
        <header className="mb-20 text-center md:text-left">
          <div className="flex items-center gap-4 mb-6 justify-center md:justify-start">
             <span className="w-12 h-px bg-black/10"></span>
             <span className="text-[10px] font-black tracking-[0.3em] uppercase text-indigo-600">Active Learning Hub</span>
          </div>
          <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-none">
            Learning <span className="text-black/10 italic">Persistence.</span>
          </h1>
          <p className="text-lg md:text-xl text-black/40 font-bold max-w-2xl leading-relaxed">
            Access your live architectural sessions and localized technical documentation. Your 6-month access period is currently active.
          </p>
        </header>

        {courses.length === 0 ? (
          <section className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-black/5 rounded-[4rem] bg-gray-50/50">
            <span className="material-symbols-outlined text-8xl text-black/5 mb-8">bookmark_add</span>
            <h2 className="font-headline text-3xl font-black text-black mb-4 uppercase">No Tracks Active</h2>
            <p className="text-black/40 max-w-sm mb-12 font-bold uppercase tracking-widest text-[10px] leading-loose">
              Initialize your learning journey by selecting a track from the primary architectural catalog.
            </p>
            <button 
              onClick={() => router.push('/#courses')}
              className="px-12 py-5 bg-black text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-zinc-800 transition-all active:scale-95 shadow-2xl"
            >
              Enter Catalog
            </button>
          </section>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {courses.map((course: any) => (
              <div key={course._id} className="group bg-white rounded-[3rem] border border-black/5 overflow-hidden transition-all hover:shadow-[0_40px_80px_rgba(0,0,0,0.06)] hover:translate-y-[-8px]">
                 <div className="aspect-16/10 bg-gray-100 relative overflow-hidden">
                    <img src={course.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt={course.title} />
                    <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent flex flex-col justify-end p-8">
                       <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">{course.instructor}</span>
                       <h3 className="font-headline text-2xl font-black text-white uppercase tracking-tight leading-tight">{course.title}</h3>
                    </div>
                 </div>
                 
                 <div className="p-8 space-y-6">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${course.isLiveActive ? 'bg-red-500 animate-pulse' : 'bg-black/10'}`}></div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-black/40">
                             {course.isLiveActive ? 'Live Now' : 'Off-Session'}
                          </span>
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full border border-black/5">6 Months Valid</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <button 
                         disabled={!course.isLiveActive}
                         onClick={() => course.zoomLink && window.open(course.zoomLink, '_blank')}
                         className={`py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all ${
                            course.isLiveActive 
                              ? 'bg-red-600 text-white shadow-xl shadow-red-100 hover:bg-red-700 active:scale-95' 
                              : 'bg-gray-100 text-black/20 cursor-not-allowed'
                         }`}
                       >
                          <span className="material-symbols-outlined text-sm">videocam</span>
                          Join Live
                       </button>

                       <button 
                         disabled={!course.pdfNoteUrl}
                         onClick={() => course.pdfNoteUrl && window.open(course.pdfNoteUrl, '_blank')}
                         className={`py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all ${
                            course.pdfNoteUrl 
                              ? 'bg-black text-white shadow-xl shadow-gray-200 hover:bg-zinc-800 active:scale-95' 
                              : 'bg-gray-100 text-black/20 cursor-not-allowed'
                         }`}
                       >
                          <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
                          Notes
                       </button>
                    </div>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Course } from '@/types';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { DashboardOverview } from './components/DashboardOverview';
import { NotesTab } from './components/NotesTab';
import { LiveTab } from './components/LiveTab';

export default function TeacherDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'notes' | 'live'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    async function fetchCourses() {
      if (!session?.user?.email) {
        setLoading(false);
        return;
      }
      try {
        const email = encodeURIComponent(session.user.email);
        const res = await fetch(`/api/teacher/${email}/courses`);
        const result = await res.json();
        if (result.success) {
          setCourses(Array.isArray(result.data) ? result.data : []);
        } else {
          setCourses([]);
        }
      } catch (err) {
        console.error('Failed to load courses:', err);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    }

    if (status === 'authenticated') {
      fetchCourses();
    } else if (status === 'unauthenticated') {
      setLoading(false);
    }
  }, [session, status]);

  const role = (session?.user as any)?.role;

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (status === 'authenticated' && role !== 'teacher') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-8">
        <div className="max-w-md w-full bg-red-50 border border-red-100 p-12 rounded-[3.5rem] text-center shadow-2xl shadow-red-100/50">
          <span className="material-symbols-outlined text-6xl text-red-500 mb-8 font-black">lock</span>
          <h1 className="font-headline text-4xl font-black text-red-600 tracking-tight mb-4 uppercase">Access Denied</h1>
          <p className="text-red-900/60 font-bold text-xs uppercase tracking-widest leading-loose mb-8">
            {role === 'admin'
              ? 'Admin accounts cannot access the teacher workspace. Please use the admin panel.'
              : 'This workspace is reserved for instructor accounts only. Please use the student portal.'}
          </p>
          <button
            onClick={() => router.push(role === 'admin' ? '/admin' : '/student/my-courses')}
            className="px-8 py-3 bg-red-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-red-700 transition-all"
          >
            {role === 'admin' ? 'Go to Admin Panel' : 'Go to Student Portal'}
          </button>
        </div>
      </div>
    );
  }

  const assignedCourse = courses.length > 0 ? courses[0] : null;

  const handleUpdateCourseState = (updatedCourse: Course) => {
    setCourses([updatedCourse]);
  };

  const handleTabClick = (tab: 'dashboard' | 'notes' | 'live') => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 selection:bg-indigo-600 selection:text-white">

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-black/5 flex items-center justify-between px-6 py-4 shadow-sm">
        <span className="text-lg font-headline font-black tracking-tight">Educator</span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle menu"
        >
          <span className="material-symbols-outlined text-2xl">
            {sidebarOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Backdrop */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`w-72 bg-white border-r border-black/5 flex flex-col fixed h-full z-50 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="p-8 border-b border-black/5 flex flex-col gap-2 mt-14 lg:mt-0">
          <span className="px-3 py-1 text-[9px] font-black tracking-[0.2rem] uppercase bg-indigo-100 text-indigo-800 rounded-full w-fit">
            Workspace
          </span>
          <h1 className="font-headline text-2xl font-black tracking-tight mt-2">Educator</h1>
          <p className="text-[10px] font-bold text-black/40 uppercase tracking-widest leading-none truncate max-w-full">
            {session?.user?.name || session?.user?.email}
          </p>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-2">
          <button
            onClick={() => handleTabClick('dashboard')}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'dashboard' ? 'bg-black text-white shadow-lg' : 'text-black/50 hover:bg-gray-100 hover:text-black'}`}
          >
            <span className="material-symbols-outlined text-lg">space_dashboard</span>
            My Dashboard
          </button>
          <button
            onClick={() => handleTabClick('notes')}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'notes' ? 'bg-black text-white shadow-lg' : 'text-black/50 hover:bg-gray-100 hover:text-black'}`}
          >
            <span className="material-symbols-outlined text-lg">picture_as_pdf</span>
            Course Notes
          </button>
          <button
            onClick={() => handleTabClick('live')}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'live' ? 'bg-black text-white shadow-lg' : 'text-black/50 hover:bg-gray-100 hover:text-black'}`}
          >
            <span className="material-symbols-outlined text-lg">videocam</span>
            Live Link
          </button>
        </nav>

        <div className="p-4 mt-auto border-t border-black/5">
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-xl text-xs font-black uppercase tracking-widest text-red-600 hover:bg-red-50 hover:text-red-700 transition-all"
          >
            <span className="material-symbols-outlined text-lg">logout</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-72 flex-1 pt-16 lg:pt-0 p-6 lg:p-16 w-full">
        <div className="max-w-4xl mx-auto">
          {!assignedCourse ? (
            <div className="bg-white rounded-4xl border border-black/5 p-10 lg:p-16 text-center flex flex-col items-center justify-center space-y-6 mt-10">
              <span className="material-symbols-outlined text-6xl text-black/10">assignment_turned_in</span>
              <h3 className="font-headline text-2xl lg:text-3xl font-black text-black tracking-tight">No Assigned Course</h3>
              <p className="text-black/40 font-medium max-w-md mx-auto text-sm">
                Your account is not linked to any course. Please contact the admin to assign you a course.
              </p>
              <p className="text-black/20 text-xs font-mono">{session?.user?.email}</p>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-8 lg:mb-12 border-b border-black/5 pb-6 lg:pb-8">
                <p className="text-[10px] font-black tracking-widest uppercase text-black/40 mb-2">Assigned Module</p>
                <h2 className="font-headline text-3xl lg:text-5xl font-black text-black tracking-tight">{assignedCourse.title}</h2>
              </div>
              <ErrorBoundary>
                {activeTab === 'dashboard' && <DashboardOverview course={assignedCourse} />}
                {activeTab === 'notes' && <NotesTab course={assignedCourse} onUpdate={handleUpdateCourseState} />}
                {activeTab === 'live' && <LiveTab course={assignedCourse} onUpdate={handleUpdateCourseState} />}
              </ErrorBoundary>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

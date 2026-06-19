'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CourseCard } from '@/components/course/CourseCard';
import { Toast } from '@/components/ui/Toast';
import { useCourses } from '@/hooks/useCourses';

import { useSession } from 'next-auth/react';

export default function CoursesPage() {
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [toast, setToast] = useState<string | null>(null);
  const [boughtCourses, setBoughtCourses] = useState<string[]>([]);
  const [isLiveEnabled, setIsLiveEnabled] = useState(false);
  const { courses, loading } = useCourses();

  useEffect(() => {
    // 1. Load from localStorage for immediate (though potentially stale) feedback
    const stored = JSON.parse(localStorage.getItem('boughtCourses') || '[]');
    setBoughtCourses(stored);

    // 2. Fetch from API if student is logged in for "Ground Truth" (handles expiry)
    async function fetchGroundTruth() {
      if (session && (session.user as any).role === 'student') {
        try {
          const res = await fetch('/api/student/my-courses');
          const result = await res.json();
            if (result.success && Array.isArray(result.data)) {
              // Ensure we store strings for reliable comparison
              const activeIds = result.data.map((c: any) => (c._id || c.id).toString());
              setBoughtCourses(activeIds);
              // Sync localStorage with Ground Truth
              localStorage.setItem('boughtCourses', JSON.stringify(activeIds));
            }
        } catch (err) {
          console.error("Failed to fetch active enrollments", err);
        }
      }
    }
    fetchGroundTruth();
  }, [session]);

  const filteredCourses = courses.filter(course => {
    const titleMatch = course.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const instructorMatch = course.instructor?.toLowerCase().includes(searchQuery.toLowerCase());
    const filterMatch = filter === 'All' || course.category === filter;
    return (titleMatch || instructorMatch) && filterMatch;
  });

  return (
    <main className="bg-white text-black font-body selection:bg-indigo-600 selection:text-white">
      <Navbar />
      <Toast message={toast} />

      <div className="pt-32 pb-24 px-8 max-w-screen-2xl mx-auto">
        {/* Header Section */}
        <header className="mb-20">
          <span className="inline-block px-4 py-1.5 mb-6 text-[10px] font-black tracking-[0.2rem] uppercase bg-gray-100 text-black rounded-full">
            Technical Registry
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter leading-none mb-8">
            The <span className="text-black/20">Full</span> Catalog <br />
            of Technical Depth.
          </h1>
          <p className="text-xl text-black/60 max-w-2xl leading-relaxed">
            Every track is a meticulously curated deep-dive into the architectural concepts, decision-making frameworks, and technical implementation details used at global scale.
          </p>
        </header>

        {/* Search & Filter Section */}
        <div className="flex flex-col md:flex-row gap-8 mb-16 items-start md:items-center justify-between pb-8 border-b border-black/5">
          <div className="relative w-full max-w-md">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-black/20">search</span>
            <input 
              type="text" 
              placeholder="Search by track or architect..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-black/5 rounded-2xl py-4 pl-12 pr-6 text-black font-bold focus:bg-white focus:border-black/20 focus:outline-none transition-all shadow-sm"
            />
          </div>
          
          <div className="flex flex-wrap gap-3">
            {['All', 'Engineering', 'AI & Data', 'Cloud', 'Security', 'Infrastructure'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-6 py-2 rounded-full text-[10px] font-black tracking-widest uppercase transition-all ${
                  filter === cat ? 'bg-black text-white shadow-lg' : 'bg-gray-50 text-black/40 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {!loading ? (
            filteredCourses.map((course) => (
              <CourseCard 
                key={course._id} 
                course={course}
                isEnrolled={!!session && (boughtCourses.includes(course._id?.toString()) || boughtCourses.includes(course.title))}
                isLiveEnabled={course.isLiveActive}
                onAddToCart={(title) => {
                  setToast(title);
                  setTimeout(() => setToast(null), 3000);
                }}
              />
            ))
          ) : (
            [1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="aspect-3/4 bg-gray-200 animate-pulse rounded-3xl" />
            ))
          )}
        </div>

        {!loading && filteredCourses.length === 0 && (
          <div className="py-32 text-center">
            <span className="material-symbols-outlined text-8xl text-black/5 mb-6">search_off</span>
            <p className="text-black/40 font-black uppercase tracking-widest text-sm">No tracks match your current selection.</p>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}

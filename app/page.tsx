'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CourseCard } from '@/components/course/CourseCard';
import { Toast } from '@/components/ui/Toast';
import { useCourses } from '@/hooks/useCourses';
import { useSession } from 'next-auth/react';

export default function Home() {
  const { data: session } = useSession();
  const [toast, setToast] = useState<string | null>(null);
  const [boughtCourses, setBoughtCourses] = useState<string[]>([]);
  const router = useRouter();
  const { courses, loading } = useCourses(4); // Show top 4 featured

  useEffect(() => {
    // 1. Load from localStorage for immediate feedback
    const stored = JSON.parse(localStorage.getItem('boughtCourses') || '[]');
    setBoughtCourses(stored);

    // 2. Fetch ground truth from API if student is logged in (handles expiry)
    async function fetchGroundTruth() {
      if (session && (session.user as any).role === 'student') {
        try {
          const res = await fetch('/api/student/my-courses');
          const result = await res.json();
            if (result.success && Array.isArray(result.data)) {
              // Ensure we store strings for reliable comparison
              const activeIds = result.data.map((c: any) => (c._id || c.id).toString());
              setBoughtCourses(activeIds);
              localStorage.setItem('boughtCourses', JSON.stringify(activeIds));
            }
        } catch (err) {
          console.error("Failed to fetch active enrollments", err);
        }
      }
    }
    fetchGroundTruth();
  }, [session]);

  return (
    <main className="bg-white text-black font-body selection:bg-on-primary-container selection:text-white">
      <Navbar />
      <Toast message={toast} />

      <div className="pt-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-8 py-16 md:py-32 max-w-screen-2xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-7 z-10 text-center md:text-left">
              <span className="inline-block px-4 py-1.5 mb-6 text-xs font-bold tracking-widest uppercase bg-gray-100 text-black rounded-full">
                The New Standard in IT Education
              </span>
              <h1 className="font-headline text-4xl sm:text-5xl md:text-7xl font-black tracking-tighter leading-[1.1] mb-8 text-black">
                Mastering IT is an <br />
                <span className="text-indigo-600">Architectural Craft.</span>
              </h1>
              <p className="text-lg md:text-xl text-black/70 max-w-2xl leading-relaxed mb-10 mx-auto md:mx-0">
                Beyond coding, we curate the technical depth required to build future-proof systems. Join ArchitectCurator for high-end editorial learning.
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-4">
                <button 
                  onClick={() => router.push('/courses')}
                  className="w-full sm:w-auto px-8 py-4 bg-black text-white font-bold rounded-xl shadow-2xl hover:bg-black/80 transition-all flex items-center justify-center gap-2"
                >
                  Explore Courses
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </div>
            <div className="md:col-span-12 lg:col-span-5 relative">
              <div className="relative z-10 aspect-4/5 md:aspect-4/5 w-full max-w-[400px] mx-auto rounded-4xl md:rounded-[2.5rem] overflow-hidden shadow-[0_48px_80px_-16px_rgba(0,0,0,0.15)] bg-gray-100 ring-1 ring-black/5">
                <img
                  alt="Modern IT Architecture Workspace"
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                  src="/images/hero.png"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent"></div>
              </div>
              <div className="absolute -top-10 -right-10 w-48 h-48 md:w-80 md:h-80 bg-indigo-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse"></div>
              <div className="absolute -bottom-10 -left-10 w-48 h-48 md:w-80 md:h-80 bg-gray-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
            </div>
          </div>
        </section>

        {/* Featured Courses Grid */}
        <section id="courses" className="bg-gray-50 py-24 px-8">
          <div className="max-w-screen-2xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
              <div>
                <h2 className="font-headline text-3xl md:text-4xl font-black tracking-tight mb-4 text-black">Curated Paths</h2>
                <p className="text-black/60 max-w-lg">Deep-dive specializations designed by industry veterans to transform you from practitioner to architect.</p>
              </div>
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => router.push('/courses')}
                  className="group flex items-center gap-2 text-black font-bold border-b-2 border-black/10 hover:border-black transition-all pb-1"
                >
                  View All Courses
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">trending_flat</span>
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {!loading ? (
                courses.map((course) => (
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
                [1, 2, 3, 4].map((i) => (
                  <div key={i} className="aspect-3/4g-gray-200 animate-pulse rounded-3xl" />
                ))
              )}
            </div>
          </div>
        </section>

        {/* Bento Grid Value Props */}
        <section className="py-24 px-8 max-w-screen-2xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-none md:grid-rows-2 gap-6 h-auto md:h-[600px]">
            <div className="md:col-span-2 md:row-span-2 bg-black p-8 md:p-12 flex flex-col justify-end rounded-4xl relative overflow-hidden group min-h-[400px]">
              <div className="absolute inset-0 z-0">
                <img 
                  src="/images/architectural_3d.png" 
                  alt="3D Architecture Render" 
                  className="w-full h-full object-cover opacity-30 group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black via-black/20 to-transparent"></div>
              </div>
              <div className="absolute top-0 right-0 p-8 md:p-12 z-10">
                <span className="material-symbols-outlined text-white/10 text-7xl md:text-9xl">architecture</span>
              </div>
              <h3 className="font-headline text-3xl md:text-4xl font-black text-white mb-4 z-10 tracking-tighter">Architectural Thinking</h3>
              <p className="text-white/60 text-lg z-10 leading-relaxed">We don't just teach languages; we teach the mental models used by staff engineers at top-tier tech firms.</p>
            </div>
            <div className="md:col-span-2 bg-gray-50 p-8 rounded-4xl flex flex-col md:flex-row gap-8 items-center group border border-black/5">
              <div className="flex-1 order-2 md:order-1">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-xl">school</span>
                  </div>
                  <h4 className="font-headline text-xl font-black">Expert Instructors</h4>
                </div>
                <p className="text-black/70 leading-relaxed text-sm">Learn directly from CTOs and Lead Architects currently working in the field with personalized mentorship.</p>
              </div>
              <div className="w-full md:w-40 aspect-square rounded-2xl overflow-hidden shadow-2xl order-1 md:order-2 ring-4 ring-white transition-transform group-hover:rotate-2">
                <img 
                  src="/images/instructor.png" 
                  alt="Expert Instructor" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="bg-gray-900 p-8 rounded-4xl flex flex-col justify-center border border-white/5">
              <span className="material-symbols-outlined text-indigo-400 text-4xl mb-4">verified</span>
              <h4 className="font-headline text-xl font-black text-white tracking-tight">Industry Certified</h4>
            </div>
            <div className="bg-gray-50 p-8 rounded-4xl flex flex-col justify-center border border-black/5">
              <span className="material-symbols-outlined text-black text-4xl mb-4">terminal</span>
              <h4 className="font-headline text-xl font-black text-black tracking-tight">Hands-on Labs</h4>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-24 md:py-32 px-8 bg-white border-t border-black/5">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-headline text-4xl md:text-7xl font-black tracking-tighter mb-10 leading-tight text-black">
              Ready to transition from <br /> 
              <span className="text-indigo-600">Developer to Architect?</span>
            </h2>
            <div className="space-y-8 max-w-2xl mx-auto">
              <p className="text-xl md:text-2xl font-bold text-black leading-relaxed">
                Our curriculum is meticulously curated to bridge the gap between intermediate development and high-level systems architecture.
              </p>
              <p className="text-lg text-black/50 leading-relaxed">
                From distributed systems and cloud-native patterns to technical leadership and decision-making frameworks, we provide the tools you need to command the most complex technical landscapes.
              </p>
              <button 
                onClick={() => router.push('/signup')}
                className="inline-block px-12 py-5 bg-black text-white font-black rounded-2xl shadow-2xl hover:bg-black/80 transition-all active:scale-95 text-lg"
              >
                Start Your Journey
              </button>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}

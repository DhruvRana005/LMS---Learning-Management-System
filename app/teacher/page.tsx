'use client';

import React, { useState } from 'react';
import { signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function TeacherAuth() {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [assignedCourseId, setAssignedCourseId] = useState('');
  const [courses, setCourses] = useState<any[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const router = useRouter();

  React.useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCourses(data);
      })
      .catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoadingAuth(true);
    
    if (authMode === 'signup') {
      try {
        const res = await fetch('/api/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, role: 'teacher', assignedCourseId }),
        });
        const result = await res.json();

        if (result.success) {
          alert('Teacher profile registered successfully! Please login with your credentials.');
          setAuthMode('login');
          setPassword('');
          setIsLoadingAuth(false);
          return;
        } else {
          setError(result.error || "Signup failed");
          setIsLoadingAuth(false);
          return;
        }
      } catch (err) {
        setError('Signup failed. Please try again.');
        setIsLoadingAuth(false);
        return;
      }
    }

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (result?.ok) {
      const { getSession } = await import('next-auth/react');
      const session = await getSession();
      if (session?.user) {
        const actualRole = (session.user as any).role;
        
        if (actualRole !== 'teacher' && actualRole !== 'admin') {
          await signOut({ redirect: false });
          setError(`Access Denied! You are registered as a ${actualRole}. This portal is for Teachers only.`);
          setIsLoadingAuth(false);
          return;
        }

        if (actualRole === 'admin') {
          router.push('/admin');
        } else {
          router.push('/teacher/dashboard');
        }
      }
    } else {
      setError(result?.error === "CredentialsSignin" ? "Invalid email or access key" : result?.error || "Authentication failed");
      setIsLoadingAuth(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center p-6 lg:p-12 overflow-hidden bg-white selection:bg-black selection:text-white">
      {/* Ambient Decorative Elements */}
      <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-indigo-100 opacity-20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-slate-100 opacity-10 blur-[150px] rounded-full"></div>
      
      {/* Overlay / Modal Backdrop */}
      <div className="fixed inset-0 bg-black/5 backdrop-blur-md z-40"></div>
      
      {/* Login/Signup Modal */}
      <div className="relative z-50 w-full max-w-[540px] bg-white rounded-2xl shadow-[0px_40px_80px_rgba(0,0,0,0.12)] overflow-hidden flex flex-col md:flex-row min-h-[600px] border border-black/5">
        {/* Left Side */}
        <div className="hidden md:flex md:w-[220px] bg-black p-8 flex-col justify-between relative overflow-hidden">
          <div className="z-10">
            <div className="text-white font-headline font-extrabold text-2xl tracking-tighter mb-2">ArchitectCurator</div>
            <div className="h-1 w-8 bg-indigo-500 mb-12"></div>
          </div>
          <div className="z-10">
            <p className="text-white/60 font-label text-[10px] tracking-[0.2em] uppercase mb-4">Instructor Portal</p>
            <h2 className="text-white font-headline text-3xl font-bold leading-tight tracking-tight">
              {authMode === 'login' ? 'Manage your technical tracks.' : 'Join as an Architectural Mentor.'}
            </h2>
          </div>
          <div className="absolute inset-0 opacity-10 mix-blend-overlay pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]"></div>
        </div>

        {/* Right Side */}
        <div className="flex-1 p-8 lg:p-12 flex flex-col bg-white">
          <a href="/" className="absolute top-6 right-6 text-black/40 hover:text-black transition-colors">
            <span className="material-symbols-outlined">close</span>
          </a>

          {/* Teacher Role Identification */}
          <div className="flex items-center gap-1 bg-indigo-50 p-1 rounded-full w-fit mb-10 self-center md:self-start">
            <div className="bg-indigo-600 text-white shadow-sm font-bold text-xs px-6 py-2 rounded-full">
              Teacher Workspace
            </div>
          </div>

          <div className="mb-8">
            <h1 className="font-headline text-3xl font-black text-black mb-2 tracking-tighter">
              {authMode === 'login' ? 'Instructor Login' : 'Instructor Signup'}
            </h1>
            <p className="text-black/60 font-medium text-sm">
              {authMode === 'login' ? 'Access your teaching dashboard' : 'Register your mentor profile'}
            </p>
          </div>

          {/* Auth Mode Toggle */}
          <div className="flex gap-8 border-b border-black/5 mb-8">
            <button 
              onClick={() => setAuthMode('login')}
              className={`pb-3 border-b-2 ${authMode === 'login' ? 'border-black text-black font-bold' : 'border-transparent text-black/40 font-semibold'} text-sm transition-all`}
            >
              Login
            </button>
            <button 
              onClick={() => setAuthMode('signup')}
              className={`pb-3 border-b-2 ${authMode === 'signup' ? 'border-black text-black font-bold' : 'border-transparent text-black/40 font-semibold'} text-sm transition-all`}
            >
              Sign Up
            </button>
          </div>

          <form className="flex-1 flex flex-col" onSubmit={handleSubmit}>
            <div className="space-y-5">
              {authMode === 'signup' && (
                <div className="group animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-2 group-focus-within:text-black transition-colors">Full Professional Name</label>
                  <input 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-50 border border-transparent rounded-xl px-4 py-3 text-black placeholder:text-black/20 focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 transition-all outline-none" 
                    placeholder="Dr. Architect" 
                    type="text" 
                    required 
                  />
                </div>
              )}

              {authMode === 'signup' && (
                <div className="group animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-2 group-focus-within:text-black transition-colors">Assigned Course Module</label>
                  <div className="relative">
                    <select
                      value={assignedCourseId}
                      onChange={(e) => setAssignedCourseId(e.target.value)}
                      className="w-full bg-gray-50 border border-black/10 rounded-xl px-4 py-3 text-black font-bold focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 transition-all appearance-none outline-none cursor-pointer"
                      required
                    >
                      <option value="" disabled>-- Choose a Track to Mentor --</option>
                      {courses.map(course => (
                        <option key={course._id} value={course._id}>{course.title}</option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none">expand_more</span>
                  </div>
                </div>
              )}
              
              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-2 group-focus-within:text-black transition-colors">Work Email</label>
                <input 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-transparent rounded-xl px-4 py-3 text-black placeholder:text-black/20 focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 transition-all outline-none" 
                  placeholder="instructor@architect.com" 
                  type="email" 
                  required 
                />
              </div>

              <div className="group">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 group-focus-within:text-black transition-colors">Access Key</label>
                </div>
                <div className="relative">
                  <input 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-50 border border-transparent rounded-xl px-4 py-3 text-black placeholder:text-black/20 focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 transition-all outline-none" 
                    placeholder="••••••••" 
                    type={showPassword ? "text" : "password"} 
                    required 
                  />
                  <button 
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 hover:text-black transition-colors" 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="material-symbols-outlined text-sm">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-8 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-black tracking-tight flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                <span className="material-symbols-outlined text-sm">warning</span>
                {error}
              </div>
            )}

            <button 
              className="w-full bg-indigo-600 text-white font-headline font-bold py-4 rounded-xl shadow-xl hover:shadow-2xl hover:translate-y-[-2px] transition-all active:scale-[0.98] mt-10 disabled:opacity-50 flex items-center justify-center gap-2" 
              type="submit"
              disabled={isLoadingAuth}
            >
              {isLoadingAuth ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Verifying...
                </>
              ) : (
                authMode === 'login' ? `Instructor Login` : `Instructor Sign Up`
              )}
            </button>
          </form>

        </div>
      </div>

    </main>
  );
}

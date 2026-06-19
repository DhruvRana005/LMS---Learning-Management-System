'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Signup() {
  const [userRole, setUserRole] = useState<'student' | 'teacher'>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const router = useRouter();

  // Load courses for teacher assignment
  useState(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(result => {
        if (result.success) setCourses(result.data);
      });
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role: userRole,
          assignedCourseId: userRole === 'teacher' ? selectedCourse : undefined
        }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/login?registered=true');
      } else {
        setError(data.error || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center p-6 lg:p-12 overflow-hidden bg-white selection:bg-black selection:text-white">
      {/* Ambient Decorative Elements */}
      <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-indigo-100 opacity-20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-slate-100 opacity-10 blur-[150px] rounded-full"></div>
      
      {/* Background Content (Blurred) */}
      <div className="fixed inset-0 z-0 opacity-10 blur-sm pointer-events-none scale-105">
        <div className="grid grid-cols-12 gap-8 p-12 h-full">
          <div className="col-span-8 bg-slate-200 rounded-xl h-[400px]"></div>
          <div className="col-span-4 bg-slate-200 rounded-xl h-[400px]"></div>
          <div className="col-span-4 bg-slate-200 rounded-xl h-[300px]"></div>
          <div className="col-span-8 bg-slate-200 rounded-xl h-[300px]"></div>
        </div>
      </div>
      
      {/* Overlay / Modal Backdrop */}
      <div className="fixed inset-0 bg-black/5 backdrop-blur-md z-40"></div>
      
      {/* Signup Modal */}
      <div className="relative z-50 w-full max-w-[540px] bg-white rounded-2xl shadow-[0px_40px_80px_rgba(0,0,0,0.12)] overflow-hidden flex flex-col md:flex-row min-h-[600px] border border-black/5">
        {/* Left Side */}
        <div className="hidden md:flex md:w-[220px] bg-black p-8 flex-col justify-between relative overflow-hidden">
          <div className="z-10">
            <div className="text-white font-headline font-extrabold text-2xl tracking-tighter mb-2">ArchitectCurator</div>
            <div className="h-1 w-8 bg-indigo-500 mb-12"></div>
          </div>
          <div className="z-10">
            <p className="text-white/60 font-label text-[10px] tracking-[0.2em] uppercase mb-4">The Craft of IT</p>
            <h2 className="text-white font-headline text-3xl font-bold leading-tight tracking-tight">
              Begin your architectural journey.
            </h2>
          </div>
          <div className="absolute inset-0 opacity-10 mix-blend-overlay pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]"></div>
        </div>

        {/* Right Side */}
        <div className="flex-1 p-8 lg:p-12 flex flex-col bg-white">
          <a href="/" className="absolute top-6 right-6 text-black/40 hover:text-black transition-colors">
            <span className="material-symbols-outlined">close</span>
          </a>

          {/* Student Role Identification */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-full w-fit mb-10 self-center md:self-start">
            <div className="bg-white text-black shadow-sm font-bold text-xs px-6 py-2 rounded-full">
              Student Workspace
            </div>
          </div>

          <div className="mb-8">
            <h1 className="font-headline text-3xl font-black text-black mb-2 tracking-tighter">
              Create Account
            </h1>
            <p className="text-black/60 font-medium text-sm">
              Register your professional {userRole} profile
            </p>
          </div>

          {/* Auth Mode Toggle */}
          <div className="flex gap-8 border-b border-black/5 mb-8">
            <a 
              href="/login"
              className="pb-3 border-b-2 border-transparent text-black/40 font-semibold text-sm hover:text-black transition-all"
            >
              Login
            </a>
            <button 
              className="pb-3 border-b-2 border-black text-black font-bold text-sm transition-all"
            >
              Sign Up
            </button>
          </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold animate-in fade-in duration-300">
                {error}
              </div>
            )}



          <form className="flex-1 flex flex-col" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div className="group animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-2 group-focus-within:text-black transition-colors">Full Professional Name</label>
                <input 
                  className="w-full bg-gray-50 border border-transparent rounded-xl px-4 py-3 text-black placeholder:text-black/20 focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 transition-all outline-none" 
                  placeholder="John Architect" 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
              </div>
              
              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-2 group-focus-within:text-black transition-colors">Corporate Email</label>
                <input 
                  className="w-full bg-gray-50 border border-transparent rounded-xl px-4 py-3 text-black placeholder:text-black/20 focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 transition-all outline-none" 
                  placeholder="name@architect.com" 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>

              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-widest text-black/40 mb-2 group-focus-within:text-black transition-colors">Access Key</label>
                <div className="relative">
                  <input 
                    className="w-full bg-gray-50 border border-transparent rounded-xl px-4 py-3 text-black placeholder:text-black/20 focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 transition-all outline-none" 
                    placeholder="••••••••" 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

            <button 
              disabled={loading}
              className="w-full bg-black text-white font-headline font-bold py-4 rounded-xl shadow-xl hover:shadow-2xl hover:translate-y-[-2px] transition-all active:scale-[0.98] mt-10 disabled:opacity-50 disabled:cursor-not-allowed" 
              type="submit"
            >
              {loading ? 'Processing...' : `Sign Up as Student`}
            </button>
          </form>

        </div>
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 w-full py-8 px-8 z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-black/40 font-bold text-[10px] tracking-widest uppercase">© 2024 ArchitectCurator IT. All rights reserved.</p>
          <div className="flex gap-6">
            <a className="text-black/40 font-bold text-[10px] tracking-widest uppercase hover:text-black transition-colors" href="#">Privacy Policy</a>
            <a className="text-black/40 font-bold text-[10px] tracking-widest uppercase hover:text-black transition-colors" href="#">Help Center</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';

const INACTIVITY_TIMEOUT = 30 * 1000;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = useCallback(() => {
    if (!mountedRef.current) return;
    signOut({ callbackUrl: '/' });
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(handleLogout, INACTIVITY_TIMEOUT);
  }, [handleLogout]);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (pathname === '/admin/auth') return;
    if (status !== 'authenticated') return;
    if ((session?.user as any)?.role !== 'admin') return;

    resetTimer();
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    events.forEach(e => window.addEventListener(e, resetTimer, { passive: true }));
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') handleLogout();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach(e => window.removeEventListener(e, resetTimer));
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [pathname, status, session, resetTimer, handleLogout]);

  useEffect(() => {
    if (pathname === '/admin/auth') return;
    if (status === 'unauthenticated' || (session && (session.user as any).role !== 'admin')) {
      router.push('/');
    }
  }, [status, session, router, pathname]);

  if (pathname === '/admin/auth') return <>{children}</>;

  if (status === 'loading') {
    return <div className="min-h-screen flex items-center justify-center font-headline font-black text-2xl uppercase tracking-tighter">Initializing System Core...</div>;
  }

  const menuItems = [
    { name: 'Dashboard', icon: 'grid_view', slug: 'dashboard' },
    { name: 'Students', icon: 'group', slug: 'students' },
    { name: 'Teachers', icon: 'engineering', slug: 'teachers' },
    { name: 'Courses', icon: 'inventory_2', slug: 'courses' },
    { name: 'Revenue', icon: 'payments', slug: 'revenue' },
  ];

  const handleNavClick = (slug: string) => {
    router.push(`/admin?tab=${slug}`);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 text-black font-body">

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-black text-white flex items-center justify-between px-6 py-4 shadow-lg">
        <span className="text-lg font-headline font-black uppercase tracking-tighter">System Admin</span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1 rounded-lg hover:bg-white/10 transition-colors"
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
          className="lg:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`w-80 bg-black text-white p-8 flex flex-col fixed h-screen shadow-2xl z-50 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="mb-12 mt-2 lg:mt-0">
          <Link href="/" className="text-2xl font-black tracking-tighter uppercase font-headline">
            System <span className="text-white/20">Admin</span>
          </Link>
          <div className="mt-2 text-[10px] font-black uppercase tracking-widest text-white/30">LMS Control Center v1.0</div>
        </div>

        <nav className="flex-1 space-y-3">
          {menuItems.map((item) => {
            const isActive = activeTab === item.slug;
            return (
              <button
                key={item.slug}
                onClick={() => handleNavClick(item.slug)}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden ${
                  isActive
                    ? 'bg-white text-black shadow-[0_20px_40px_rgba(255,255,255,0.1)] scale-[1.02]'
                    : 'text-white/40 hover:bg-white/10 hover:text-white hover:translate-x-2'
                }`}
              >
                {isActive && <div className="absolute left-0 top-0 w-1.5 h-full bg-indigo-500"></div>}
                <span className={`material-symbols-outlined transition-all transform ${isActive ? 'text-black scale-110' : 'text-white/20 group-hover:text-indigo-400 group-hover:scale-110'}`}>
                  {item.icon}
                </span>
                <span className={`font-headline font-bold text-xs uppercase tracking-widest transition-colors ${isActive ? 'text-black' : 'group-hover:text-white'}`}>
                  {item.name}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="pt-8 border-t border-white/10 mt-8 space-y-4">
          <div className="flex items-center gap-4 px-2">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-black shadow-lg shadow-indigo-500/20">A</div>
            <div>
              <p className="text-xs font-black uppercase tracking-tight">Platform Admin</p>
              <p className="text-[10px] text-white/40 lowercase">{session?.user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-red-400 hover:bg-red-500/10 transition-all font-headline font-black text-[10px] uppercase tracking-widest"
          >
            <span className="material-symbols-outlined">logout</span>
            Terminate Session
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-80 pt-16 lg:pt-0 p-6 lg:p-12 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { cart } = useCart();
  const { data: session } = useSession();

  return (
    <nav className="fixed top-0 w-full z-50 glass-nav shadow-[0px_20px_40px_rgba(25,28,30,0.06)] bg-white/80 backdrop-blur-md border-b border-black/5">
      <div className="flex justify-between items-center px-8 h-20 w-full max-w-screen-2xl mx-auto">
        <Link href="/" className="text-2xl font-bold tracking-tighter text-black font-headline">
          ArchitectCurator
        </Link>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-10 font-headline font-semibold tracking-tight">
          <Link className="relative text-black transition-all duration-300 hover:text-indigo-600 group py-2" href="/">
            Home
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 group-hover:w-full"></span>
          </Link>
          <Link className="relative text-black transition-all duration-300 hover:text-indigo-600 group py-2" href="/courses">
            Courses
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 group-hover:w-full"></span>
          </Link>
          <Link className="relative text-black transition-all duration-300 hover:text-indigo-600 group py-2" href="/about">
            About Us
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 group-hover:w-full"></span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/student/cart" className="relative group p-2 mr-2">
            <span className="material-symbols-outlined text-2xl text-black">shopping_cart</span>
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                {cart.length}
              </span>
            )}
          </Link>

          <div className="hidden sm:flex items-center gap-4 relative">
            {session ? (
              <div className="relative profile-dropdown-container">
                <button 
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-3 px-4 py-2 hover:bg-black/5 rounded-xl transition-all duration-300 active:scale-95 group"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-lg group-hover:shadow-indigo-200 transition-all">
                    {session.user?.name?.[0].toUpperCase()}
                  </div>
                  <div className="flex flex-col items-start leading-none uppercase">
                    <span className="text-[10px] font-black tracking-tight text-black flex items-center gap-1">
                      Hi, {session.user?.name?.split(' ')[0]}
                      <span className={`material-symbols-outlined text-xs transition-transform ${isProfileOpen ? 'rotate-180' : ''}`}>expand_more</span>
                    </span>
                    <span className="text-[8px] font-bold text-black/30 tracking-widest">{(session.user as any).role}</span>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isProfileOpen && (
                  <div className="absolute top-14 right-0 w-64 bg-white border border-black/5 rounded-2xl shadow-[0px_20px_40px_rgba(0,0,0,0.1)] p-4 flex flex-col gap-2 z-60 animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-2 pb-4 border-b border-black/5 mb-2">
                       <p className="font-headline text-sm font-black text-black leading-tight uppercase tracking-tight">{session.user?.name}</p>
                       <p className="text-[10px] text-black/40 font-bold lowercase">{session.user?.email}</p>
                    </div>

                    {/* ROLE-SPECIFIC DASHBOARD NAVIGATION */}
                    <Link 
                      href={ 
                        (session.user as any).role === 'admin' ? '/admin' :
                        (session.user as any).role === 'teacher' ? '/teacher/dashboard' : 
                        '/student/my-courses' 
                      }
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 p-3 hover:bg-black/5 rounded-xl transition-all group"
                    >
                      <span className="material-symbols-outlined text-black/20 group-hover:text-black">
                        {
                          (session.user as any).role === 'admin' ? 'admin_panel_settings' :
                          (session.user as any).role === 'teacher' ? 'grid_view' : 
                          'school'
                        }
                      </span>
                      <span className="text-xs font-black uppercase tracking-widest text-black/60 group-hover:text-black">
                        {
                          (session.user as any).role === 'admin' ? 'Command Center' :
                          (session.user as any).role === 'teacher' ? 'Instructor Hub' : 
                          'My Courses'
                        }
                      </span>
                    </Link>

                    {(session.user as any).role === 'student' && (
                      <Link 
                        href="/student/cart" 
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 p-3 hover:bg-black/5 rounded-xl transition-all group"
                      >
                        <span className="material-symbols-outlined text-black/20 group-hover:text-black">shopping_cart</span>
                        <span className="text-xs font-black uppercase tracking-widest text-black/60 group-hover:text-black">Cart Registry</span>
                      </Link>
                    )}

                    <button 
                      onClick={() => { signOut(); setIsProfileOpen(false); }} 
                      className="flex items-center gap-3 p-3 hover:bg-red-50 text-black/60 hover:text-red-600 rounded-xl transition-all group mt-2 pt-4 border-t border-black/5"
                    >
                      <span className="material-symbols-outlined text-black/10 group-hover:text-red-500">logout</span>
                      <span className="text-xs font-black uppercase tracking-widest">Terminate Session</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="px-6 py-2.5 text-sm font-semibold text-black hover:opacity-80 transition-all duration-300 active:scale-95">
                  Login
                </Link>
                <Link href="/signup" className="px-6 py-2.5 text-sm font-semibold bg-black text-white rounded-lg hover:opacity-80 transition-all duration-300 active:scale-95 text-center shadow-lg">
                  Sign Up
                </Link>
              </>
            )}
          </div>
          
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden w-10 h-10 flex items-center justify-center text-black"
          >
            <span className="material-symbols-outlined">{isMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-black/5 shadow-xl animate-in slide-in-from-top duration-300">
          <div className="flex flex-col p-8 gap-6 font-headline font-bold text-lg">
            <Link onClick={() => setIsMenuOpen(false)} href="/">Home</Link>
            <Link onClick={() => setIsMenuOpen(false)} href="/courses">Courses</Link>
            <Link onClick={() => setIsMenuOpen(false)} href="/about">About Us</Link>
            <div className="pt-6 border-t border-black/5 flex flex-col gap-4">
              {session ? (
                <button 
                  onClick={() => { signOut(); setIsMenuOpen(false); }}
                  className="text-center py-4 rounded-xl bg-black text-white"
                >
                  Logout
                </button>
              ) : (
                <>
                  <Link onClick={() => setIsMenuOpen(false)} href="/login" className="text-center py-4 rounded-xl bg-gray-50">Login</Link>
                  <Link onClick={() => setIsMenuOpen(false)} href="/signup" className="text-center py-4 rounded-xl bg-black text-white">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

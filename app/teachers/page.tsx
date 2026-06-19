'use client';

import React, { useState } from 'react';

const teachers = [
  {
    name: "Marcus Vane",
    role: "Principal Cloud Architect",
    company: "Ex-AWS Staff",
    specialization: "Cloud Computing",
    bio: "Marcus directed large-scale infrastructure migrations for Fortune 500 companies. He brings 15 years of hyperscale experience to his curriculum.",
    image: "/images/teacher_marcus.jpg",
    courses: ["Cloud Architecture Masterclass", "Serverless Patterns"]
  },
  {
    name: "Sarah Chen",
    role: "Chief Security Officer",
    company: "VORTEX_CORE",
    specialization: "Cybersecurity",
    bio: "A pioneer in threat modeling and zero-trust architecture. Sarah has secured some of the most sensitive financial networks in the world.",
    image: "/images/teacher_sarah.jpg",
    courses: ["Cybersecurity Essentials", "Ethical Hacking Workshop"]
  },
  {
    name: "David Park",
    role: "Engineering Director",
    company: "NEXUS_DEV",
    specialization: "Full-Stack Engineering",
    bio: "David specializes in building high-performance reactive systems. He focuses on the architectural decisions that make frontend-driven apps scale.",
    image: "/images/teacher_david.jpg",
    courses: ["Full-Stack Development", "Reactive Systems Design"]
  },
  {
    name: "Elena Rossi",
    role: "Lead Systems Architect",
    company: "SYNTHTECH",
    specialization: "Architectural Thinking",
    bio: "Elena bridges the gap between engineering and leadership. Her course on mental models is the most requested on the platform.",
    image: "/images/teacher_elena.jpg",
    courses: ["Architectural Thinking", "Technical Leadership"]
  }
];

export default function TeachersHub() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [filter, setFilter] = useState('All');

  const filteredTeachers = filter === 'All' 
    ? teachers 
    : teachers.filter(t => t.specialization === filter);

  return (
    <main className="bg-white text-black font-body selection:bg-indigo-600 selection:text-white">
      {/* Navbar Shared with Home */}
      <nav className="fixed top-0 w-full z-50 glass-nav shadow-[0px_20px_40px_rgba(25,28,30,0.06)]">
        <div className="flex justify-between items-center px-8 h-20 w-full max-w-screen-2xl mx-auto">
          <a href="/" className="text-2xl font-bold tracking-tighter text-black font-headline">
            ArchitectCurator
          </a>
          
          <div className="hidden md:flex items-center gap-10 font-headline font-semibold tracking-tight">
            <a href="/" className="relative text-black transition-all duration-300 hover:opacity-60">Home</a>
            <a href="/courses" className="relative text-black transition-all duration-300 hover:opacity-60">Courses</a>
            <a href="/teachers" className="relative text-black transition-all duration-300 border-b-2 border-black">Teachers</a>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-4">
              <a href="/login" className="px-6 py-2.5 text-sm font-semibold text-black hover:opacity-80 transition-all active:scale-95">
                Login
              </a>
              <a href="/signup" className="px-6 py-2.5 text-sm font-semibold bg-black text-white rounded-lg hover:opacity-80 transition-all active:scale-95 text-center shadow-lg">
                Sign Up
              </a>
            </div>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden w-10 h-10 flex items-center justify-center text-black">
              <span className="material-symbols-outlined">{isMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-black/5 shadow-xl animate-in slide-in-from-top duration-300">
            <div className="flex flex-col p-8 gap-6 font-headline font-bold text-lg">
              <a onClick={() => setIsMenuOpen(false)} href="/">Home</a>
              <a onClick={() => setIsMenuOpen(false)} href="/courses">Courses</a>
              <a onClick={() => setIsMenuOpen(false)} href="/teachers">Teachers</a>
              <div className="pt-6 border-t border-black/5 flex flex-col gap-4">
                <a href="/login" className="text-center py-4 rounded-xl bg-gray-50">Login</a>
                <a href="/signup" className="text-center py-4 rounded-xl bg-black text-white">Sign Up</a>
              </div>
            </div>
          </div>
        )}
      </nav>

      <div className="pt-32 pb-24 px-8 max-w-screen-2xl mx-auto">
        {/* Header Section */}
        <header className="mb-20 text-center md:text-left">
          <span className="inline-block px-4 py-1.5 mb-6 text-[10px] font-black tracking-[0.2em] uppercase bg-gray-100 text-black rounded-full">
            The Hub of Technical Excellence
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter leading-none mb-8">
            Learn from the <br />
            <span className="text-indigo-600">Architects of Tech.</span>
          </h1>
          <p className="text-xl text-black/60 max-w-2xl leading-relaxed">
            Our instructors aren't just teachers—they are current CTOs, Staff Engineers, and Lead Architects who have built the systems you use every day.
          </p>
        </header>

        {/* Filter Section */}
        <div className="flex flex-wrap gap-4 mb-16 pb-8 border-b border-black/5">
          {['All', 'Cloud Computing', 'Cybersecurity', 'Full-Stack Engineering', 'Architectural Thinking'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2.5 rounded-full text-xs font-black tracking-widest uppercase transition-all ${
                filter === cat ? 'bg-black text-white shadow-xl translate-y-[-2px]' : 'bg-gray-50 text-black/40 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Teachers Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {filteredTeachers.map((teacher, idx) => (
            <div key={idx} className="group bg-white rounded-[2.5rem] p-8 md:p-12 border border-black/5 hover:border-black/10 transition-all duration-500 hover:shadow-2xl flex flex-col md:flex-row gap-10 items-center md:items-start text-center md:text-left">
              <div className="w-48 h-48 md:w-56 md:h-56 rounded-[2rem] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700 shadow-2xl relative">
                <img 
                  src={teacher.image} 
                  alt={teacher.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-[2rem]"></div>
              </div>
              <div className="flex-1 flex flex-col">
                <div className="mb-6">
                  <span className="text-[10px] font-black tracking-widest uppercase text-indigo-600 mb-2 block">{teacher.company}</span>
                  <h2 className="font-headline text-3xl font-black tracking-tight mb-2 uppercase">{teacher.name}</h2>
                  <p className="font-bold text-sm text-black/40 tracking-tight">{teacher.role}</p>
                </div>
                <p className="text-black/60 text-sm leading-relaxed mb-8 flex-1">
                  {teacher.bio}
                </p>
                <div className="flex flex-wrap gap-2 mb-8 justify-center md:justify-start">
                  {teacher.courses.map((course, cIdx) => (
                    <span key={cIdx} className="px-3 py-1 bg-gray-50 text-[10px] font-bold text-black border border-black/5 rounded-full">
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <section className="mt-32 p-12 md:p-20 bg-black rounded-[3rem] text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-20 opacity-10">
            <span className="material-symbols-outlined text-white text-[10rem]">rocket_launch</span>
          </div>
          <h2 className="font-headline text-3xl md:text-5xl font-black text-white mb-6 tracking-tighter">Are you an Architect?</h2>
          <p className="text-white/60 text-lg mb-10 max-w-xl mx-auto">
            Join our curated network of experts and help shape the next generation of technical leaders. Apply to teach at ArchitectCurator today.
          </p>
          <button className="px-10 py-5 bg-white text-black font-black rounded-2xl hover:bg-gray-100 transition-all active:scale-95 shadow-2xl">
            Apply to Teach
          </button>
        </section>
      </div>

      {/* Footer Shared with Home */}
      <footer className="w-full border-t border-black/5 bg-gray-50">
        <div className="flex flex-col md:flex-row justify-between items-center py-16 px-8 max-w-7xl mx-auto gap-8">
          <div className="text-center md:text-left">
            <div className="text-2xl font-black text-black mb-3 tracking-tighter uppercase">ArchitectCurator</div>
            <div className="font-body text-[10px] font-black tracking-[0.2em] uppercase text-black/30">© 2024 ArchitectCurator IT. All rights reserved.</div>
          </div>
          <div className="flex flex-wrap justify-center gap-8 font-headline font-bold text-[10px] tracking-[0.2em] uppercase">
            <a className="text-black/40 hover:text-black transition-colors" href="#">Privacy Policy</a>
            <a className="text-black/40 hover:text-black transition-colors" href="#">Terms Service</a>
            <a className="text-black/40 hover:text-black transition-colors" href="/teachers">Teachers Hub</a>
            <a className="text-black/40 hover:text-black transition-colors" href="#">API Docs</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

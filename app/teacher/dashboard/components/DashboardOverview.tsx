'use client';

import React from 'react';

interface DashboardOverviewProps {
  course: any;
}

export function DashboardOverview({ course }: DashboardOverviewProps) {
  if (!course) return null;

  return (
    <div className="flex animate-in fade-in duration-300">
      <div className="bg-white rounded-4xl border border-black/5 overflow-hidden shadow-xl max-w-sm w-full">
        <div className="h-56 relative group">
          <img 
            src={course.image} 
            alt={course.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent"></div>
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="text-[10px] uppercase tracking-widest font-black text-indigo-300 drop-shadow-md">{course.category}</span>
            <h3 className="font-headline text-xl font-black leading-tight line-clamp-2 mt-1 uppercase italic tracking-tighter">{course.title}</h3>
          </div>
        </div>
        
        <div className="p-6">
          <div className="flex gap-4">
            <div className="flex-1 flex flex-col gap-1 p-4 bg-gray-50 rounded-xl border border-black/5 group hover:border-red-100 transition-colors">
              <span className="text-[10px] font-black uppercase tracking-widest text-black/40 flex items-center justify-between">
                Live Status 
                <span className={`material-symbols-outlined text-[12px] ${course.isLiveActive ? 'text-red-500 animate-pulse' : ''}`}>sensors</span>
              </span>
              <span className={`text-xs font-bold ${course.isLiveActive ? 'text-red-600' : 'text-black/20'}`}>
                {course.isLiveActive ? 'ACTIVE' : 'OFFLINE'}
              </span>
            </div>
            <div className="flex-1 flex flex-col gap-1 p-4 bg-gray-50 rounded-xl border border-black/5 group hover:border-indigo-100 transition-colors">
              <span className="text-[10px] font-black uppercase tracking-widest text-black/40 flex items-center justify-between">
                Curriculum 
                <span className={`material-symbols-outlined text-[12px] ${course.pdfNoteUrl ? 'text-indigo-600' : ''}`}>description</span>
              </span>
              <span className={`text-xs font-bold ${course.pdfNoteUrl ? 'text-indigo-600' : 'text-black/20'}`}>
                {course.pdfNoteUrl ? 'READY' : 'MISSING'}
              </span>
            </div>
          </div>
          
          <div className="mt-4 p-4 border border-black/5 rounded-xl bg-slate-50 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[9px] font-black uppercase tracking-widest text-black/30">Enrolled Students</span>
              <span className="text-sm font-black text-black">{course.realStudentsCount || 0} Active</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-white border border-black/5 flex items-center justify-center text-black/20">
              <span className="material-symbols-outlined text-sm">group</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

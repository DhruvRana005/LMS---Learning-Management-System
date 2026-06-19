'use client';

import React, { useState, useEffect } from 'react';

interface LiveTabProps {
  course: any;
  onUpdate: (updatedCourse: any) => void;
}

export function LiveTab({ course, onUpdate }: LiveTabProps) {
  const [zoomLink, setZoomLink] = useState(course.zoomLink || '');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    setZoomLink(course.zoomLink || '');
  }, [course]);

  const handleUpdateZoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    setIsUploading(true);

    try {
      const res = await fetch(`/api/courses/${course._id}/resources`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zoomLink, isLiveActive: true })
      });

      if (!res.ok) throw new Error("Failed to save Zoom link");

      onUpdate({ ...course, zoomLink, isLiveActive: true });
      alert("Live Class Link successfully saved and session is now LIVE!");
      
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleToggleLive = async (newStatus: boolean) => {
    if (!course) return;
    setIsUploading(true);
    try {
      const res = await fetch(`/api/courses/${course._id}/resources`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isLiveActive: newStatus })
      });

      if (!res.ok) throw new Error("Failed to update live status");

      onUpdate({ ...course, isLiveActive: newStatus });
      if (!newStatus) alert("Live session ended successfully.");
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-4xl border border-black/5 p-8 lg:p-12 shadow-lg animate-in fade-in duration-300">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600">
          <span className="material-symbols-outlined text-2xl">videocam</span>
        </div>
        <div>
          <h3 className="font-headline text-2xl font-black text-black tracking-tight">Configure Live Broadcast</h3>
          <p className="text-black/40 font-medium text-sm mt-1">Provide your Zoom URL to activate the student session button.</p>
        </div>
      </div>
      
      <div className="space-y-8">
        {/* Live Status Indicator (Visual Feedback Only) */}
        <div className={`p-6 rounded-3xl border flex items-center gap-4 transition-all ${course.isLiveActive ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-black/5'}`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${course.isLiveActive ? 'bg-red-600 text-white animate-pulse' : 'bg-gray-200 text-black/20'}`}>
            <span className="material-symbols-outlined text-sm">{course.isLiveActive ? 'sensors' : 'sensors_off'}</span>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-0.5">Current Status</p>
            <h4 className="font-headline font-black text-sm text-black leading-none">{course.isLiveActive ? 'ON AIR' : 'OFFLINE'}</h4>
          </div>
        </div>

        <form onSubmit={handleUpdateZoom} className="space-y-8">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-widest text-black/40 flex items-center gap-2">
              Instructor Zoom URL
            </label>
            <input 
              type="url"
              value={zoomLink}
              onChange={(e) => setZoomLink(e.target.value)}
              placeholder="https://us04web.zoom.us/j/..."
              required
              className="w-full bg-gray-50 border border-black/10 p-5 rounded-2xl font-bold focus:outline-none focus:bg-white focus:border-red-300 focus:ring-4 focus:ring-red-50 transition-all opacity-100 placeholder:text-black/10"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              type="submit"
              disabled={isUploading}
              className="flex-1 py-5 bg-black text-white font-black uppercase tracking-widest rounded-2xl hover:bg-zinc-800 transition-all active:scale-[0.98] shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isUploading ? <><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Generating Session...</> : 'Save & Go Live'}
            </button>
            
            {course.isLiveActive && (
              <button 
                type="button"
                onClick={() => handleToggleLive(false)}
                disabled={isUploading}
                className="py-5 px-10 bg-white text-red-600 border-2 border-red-100 font-black uppercase tracking-widest rounded-2xl hover:bg-red-50 transition-all active:scale-[0.98] shadow-sm flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">cancel</span>
                End Session
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

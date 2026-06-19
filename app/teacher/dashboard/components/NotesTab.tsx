'use client';

import React, { useState } from 'react';

interface NotesTabProps {
  course: any;
  onUpdate: (updatedCourse: any) => void;
}

export function NotesTab({ course, onUpdate }: NotesTabProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteNote = async () => {
    if (!course?.pdfNoteUrl) return;
    if (!confirm('Are you sure you want to delete this PDF note?')) return;
    setIsDeleting(true);
    try {
      // Delete the file from disk
      await fetch(`/api/upload?url=${encodeURIComponent(course.pdfNoteUrl)}`, {
        method: 'DELETE',
      });

      // Clear pdfNoteUrl from the course in DB
      const res = await fetch(`/api/courses/${course._id}/resources`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfNoteUrl: '' }),
      });

      if (!res.ok) throw new Error('Failed to remove note from course');

      onUpdate({ ...course, pdfNoteUrl: '' });
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course || !file) return;
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!uploadRes.ok) throw new Error("File upload failed");
      const uploadData = await uploadRes.json();
      
      const res = await fetch(`/api/courses/${course._id}/resources`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfNoteUrl: uploadData.url })
      });

      if (!res.ok) throw new Error("Failed to link note to course");

      onUpdate({ ...course, pdfNoteUrl: uploadData.url });
      alert("Notes uploaded successfully!");
      setFile(null);
      
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-4xl border border-black/5 p-8 lg:p-12 shadow-lg animate-in fade-in duration-300">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
          <span className="material-symbols-outlined text-2xl">picture_as_pdf</span>
        </div>
        <div>
          <h3 className="font-headline text-2xl font-black text-black tracking-tight">Publish Study Material</h3>
          <p className="text-black/40 font-medium text-sm mt-1">Distribute digital architectural frameworks to your students.</p>
        </div>
      </div>

      {/* Current Note Status Block */}
      <div className={`mb-8 p-6 rounded-3xl border flex items-center justify-between transition-all ${course.pdfNoteUrl ? 'bg-indigo-50 border-indigo-100' : 'bg-gray-50 border-black/5'}`}>
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${course.pdfNoteUrl ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-200 text-black/20'}`}>
            <span className="material-symbols-outlined text-sm">{course.pdfNoteUrl ? 'description' : 'no_sim'}</span>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-0.5">Note Availability</p>
            <h4 className="font-headline font-black text-sm text-black leading-none uppercase tracking-tighter">
              {course.pdfNoteUrl ? 'DOCUMENT ACTIVE' : 'NO NOTES UPLOADED'}
            </h4>
          </div>
        </div>
        {course.pdfNoteUrl && (
          <div className="flex items-center gap-2">
            <a 
              href={course.pdfNoteUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">visibility</span>
              Preview
            </a>
            <button
              type="button"
              onClick={handleDeleteNote}
              disabled={isDeleting}
              className="px-4 py-2 bg-white text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm flex items-center gap-2 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-sm">delete</span>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </div>
      
      <form onSubmit={handleUpdateNotes} className="space-y-6">
        <div className="border-2 border-dashed border-black/10 rounded-3xl p-12 lg:p-20 flex flex-col items-center justify-center text-center bg-gray-50 hover:bg-gray-100 transition-all relative cursor-pointer group hover:border-indigo-300">
          <input 
            type="file" 
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="absolute inset-0 opacity-0 cursor-pointer z-10"
          />
          <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 group-hover:text-indigo-600 transition-all duration-300 text-black/20">
            <span className="material-symbols-outlined text-3xl">upload_file</span>
          </div>
          <h4 className="font-headline font-black text-lg text-black mb-1">
            {file ? file.name : "Drag documents here"}
          </h4>
          <p className="text-sm font-medium text-black/40">
             or click to browse local files (PDF only)
          </p>
          
          {course.pdfNoteUrl && !file && (
            <div className="absolute top-4 right-4 bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
              <span className="material-symbols-outlined text-[10px]">check_circle</span>
              Status: Active
            </div>
          )}
        </div>

        <button 
          type="submit"
          disabled={isUploading || !file}
          className="w-full py-5 bg-black text-white font-black uppercase tracking-widest rounded-2xl hover:bg-black/90 transition-all active:scale-[0.98] shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isUploading ? <><span className="material-symbols-outlined animate-spin text-sm">cycle</span> Uploading Note...</> : 'Save & Distribute Note'}
        </button>
      </form>
    </div>
  );
}

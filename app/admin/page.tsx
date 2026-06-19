'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

function AdminDashboardContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get('tab') || 'dashboard';
  
  const [stats, setStats] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states for Course CRUD
  const [courseForm, setCourseForm] = useState<any>({ 
    title: '', price: '', category: 'Engineering', image: '', instructor: '',
    zoomLink: '', pdfNoteUrl: '', isLiveActive: false 
  });
  const [editingId, setEditingId] = useState<string | null>(null);



  useEffect(() => {
    if (status === 'authenticated') {
      fetchData();
    }
  }, [activeTab, status]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit for MongoDB Base64
        alert("Image size too large. Please use an image under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCourseForm({ ...courseForm, image: reader.result as string });
      }
      reader.readAsDataURL(file);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      let res;
      if (activeTab === 'dashboard' || activeTab === 'revenue') {
        res = await fetch('/api/admin/stats');
      } else if (activeTab === 'students') {
        res = await fetch('/api/admin/students');
      } else if (activeTab === 'courses') {
        res = await fetch('/api/admin/courses');
      } else if (activeTab === 'teachers') {
        res = await fetch('/api/admin/teachers');
      }

      if (res && res.ok) {
        const result = await res.json();
        if (result.success) {
          const data = result.data;
          if (activeTab === 'dashboard' || activeTab === 'revenue') setStats(data);
          else if (activeTab === 'students') setStudents(data);
          else if (activeTab === 'courses') setCourses(data);
          else if (activeTab === 'teachers') setTeachers(data);
        } else {
          console.error("API Error State:", result.error);
        }
      } else {
        console.error("HTTP Error:", res?.status);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const res = await fetch('/api/admin/courses', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingId ? { ...courseForm, _id: editingId } : courseForm)
    });
    const result = await res.json();
    if (result.success) {
      setCourseForm({ title: '', price: '', category: 'Engineering', image: '', instructor: '', zoomLink: '', pdfNoteUrl: '', isLiveActive: false });
      setEditingId(null);
      fetchData();
    } else {
      alert("System Refused Update: " + result.error);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (confirm('Are you sure you want to delete this track?')) {
      const res = await fetch(`/api/admin/courses?id=${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        fetchData();
      } else {
        alert("Deletion Failed: " + result.error);
      }
    }
  };

  const handleDeleteStudent = async (id: string) => {
    if (confirm('CAUTION: Are you sure you want to PERMANENTLY remove this student from the system?')) {
      const res = await fetch(`/api/admin/students?id=${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        fetchData();
      } else {
        alert("System Refused Student Deletion: " + result.error);
      }
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    if (confirm('CAUTION: Are you sure you want to PERMANENTLY remove this instructor? All linked metadata will be lost.')) {
      const res = await fetch(`/api/admin/teachers?id=${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        fetchData();
      } else {
        alert("System Refused Instructor Deletion: " + result.error);
      }
    }
  };

  if (status === 'loading' || (loading && !stats && !students.length && !courses.length && !teachers.length)) {
    return <div className="min-h-screen p-12 bg-white">
      <div className="animate-pulse space-y-8">
        <div className="h-12 w-1/3 bg-black/5 rounded-2xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[1,2,3,4].map(i => <div key={i} className="h-40 bg-black/5 rounded-[2.5rem]"></div>)}
        </div>
      </div>
    </div>;
  }

  const isAdmin = session?.user && ((session.user as any).role === 'admin' || session.user.email === 'admin000@gmail.com'); 
  
  if (status === 'authenticated' && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-8">
        <div className="max-w-md w-full bg-indigo-50 border border-indigo-100 p-12 rounded-[3.5rem] text-center shadow-2xl shadow-indigo-100/50">
          <span className="material-symbols-outlined text-6xl text-indigo-500 mb-8 font-black">shield_person</span>
          <h1 className="font-headline text-4xl font-black text-indigo-600 tracking-tight mb-4 uppercase">Registry Restricted</h1>
          <p className="text-indigo-900/60 font-bold text-xs uppercase tracking-widest leading-loose">
            Administrative credentials required. This workspace is protected by enterprise-grade security protocols.
          </p>
          <button onClick={() => router.push('/login')} className="mt-8 bg-indigo-600 text-white px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-200">
             Switch Identity
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <header>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-black/5 shadow-sm">
          <div>
             <h1 className="font-headline text-5xl font-black uppercase tracking-tighter mb-2">
               {activeTab} <span className="text-indigo-600">Registry</span>
             </h1>
             <p className="text-black/40 font-bold uppercase tracking-widest text-[10px]">Real-time system data synchronization active</p>
          </div>
          <div className="flex items-center gap-4">
             <button 
               onClick={fetchData}
               disabled={loading}
               className="bg-black text-white px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-3 hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-50"
             >
                <span className={`material-symbols-outlined text-sm ${loading ? 'animate-spin' : ''}`}>sync</span>
                {loading ? 'Refreshing...' : 'Refresh Data'}
             </button>
             <div className="bg-indigo-50 px-6 py-4 rounded-2xl border border-indigo-100 hidden sm:flex items-center gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-0.5">DB Connection</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                    <span className="font-bold text-xs uppercase tracking-tight">Active</span>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </header>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Total Students', value: stats?.students || 0, icon: 'group' },
            { label: 'Active Teachers', value: stats?.teachers || 0, icon: 'engineering' },
            { label: 'Catalog Size', value: stats?.courses || 0, icon: 'inventory_2' },
            { label: 'Total Revenue', value: `₹${(stats?.revenue || 0).toLocaleString()}`, icon: 'account_balance_wallet', highlight: true },
          ].map((card, i) => (
            <div key={i} className={`p-10 rounded-[3rem] border border-black/5 flex flex-col justify-between min-h-[220px] transition-all hover:translate-y-[-8px] hover:shadow-2xl ${card.highlight ? 'bg-black text-white shadow-2xl shadow-indigo-100' : 'bg-white'}`}>
              <div>
                <span className={`material-symbols-outlined text-4xl mb-12 ${card.highlight ? 'text-indigo-400' : 'text-black/20'}`}>{card.icon}</span>
                <h3 className={`text-[10px] font-black uppercase tracking-widest mb-2 ${card.highlight ? 'opacity-40' : 'text-black/40'}`}>{card.label}</h3>
              </div>
              <p className="text-5xl font-headline font-black tracking-tighter">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* STUDENTS TAB */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-[2.5rem] border border-black/5 overflow-hidden shadow-sm">
          {students.length > 0 ? (
            <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-black text-white text-[10px] font-black uppercase tracking-[0.2em]">
                <tr>
                  <th className="px-10 py-8">Learner Identity</th>
                  <th className="px-10 py-8">Communication</th>
                  <th className="px-10 py-8">Enrollment Matrix</th>
                  <th className="px-10 py-8 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {students.map((s: any) => (
                  <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-black text-xs uppercase">{s.name ? s.name[0] : 'U'}</div>
                          <span className="font-black uppercase tracking-tight">{s.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-10 py-8 text-black/40 font-bold text-xs lowercase">{s.email}</td>
                    <td className="px-10 py-8">
                      <div className="flex flex-wrap gap-2">
                          {s.courseNames?.map((name: string, idx: number) => (
                            <span key={idx} className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[9px] font-black uppercase border border-indigo-100">{name}</span>
                          )) || <span className="text-[10px] text-black/20 font-bold uppercase tracking-widest">No Active Tracks</span>}
                      </div>
                    </td>
                    <td className="px-10 py-8 text-center">
                       <button 
                         onClick={() => handleDeleteStudent(s._id)}
                         className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                       >
                         <span className="material-symbols-outlined text-xl">person_remove</span>
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          ) : (
            <div className="p-20 text-center">
               <span className="material-symbols-outlined text-5xl text-black/5 mb-4">person_off</span>
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-black/20">No learner records found in database</p>
            </div>
          )}
        </div>
      )}

      {/* COURSES TAB */}
      {activeTab === 'courses' && (
        <div className="space-y-12">
          {/* Add / Edit Form */}
          <div className="bg-white p-12 rounded-[3.5rem] border border-black/5 shadow-xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-[100px] opacity-40 pointer-events-none"></div>
             <h2 className="font-headline text-3xl font-black uppercase mb-10 tracking-tighter">
               {editingId ? 'Modify System' : 'Catalog'} <span className="text-indigo-600">Persistence</span>
             </h2>
             <form onSubmit={handleCourseSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-2">Track Nomenclature</label>
                   <input required placeholder="Track Title" className="w-full bg-gray-50 p-5 rounded-2xl border border-black/5 font-bold focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all outline-none" value={courseForm.title} onChange={e => setCourseForm({...courseForm, title: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-2">Assigned Instructor</label>
                   <input required placeholder="Instructor Name" className="w-full bg-gray-50 p-5 rounded-2xl border border-black/5 font-bold focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all outline-none" value={courseForm.instructor} onChange={e => setCourseForm({...courseForm, instructor: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-2">Market Valuation</label>
                   <input required placeholder="Price (e.g. ₹12,999)" className="w-full bg-gray-50 p-5 rounded-2xl border border-black/5 font-bold focus:bg-white focus:ring-4 focus:ring-indigo-50 transition-all outline-none" value={courseForm.price} onChange={e => setCourseForm({...courseForm, price: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-2">Catalog Visualization (Image)</label>
                   <div className="relative group">
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                        required={!editingId}
                      />
                      <div className="w-full bg-gray-50 p-5 rounded-2xl border border-dashed border-black/10 flex items-center justify-between group-hover:border-indigo-400 transition-all">
                        <span className="text-black/40 font-bold text-xs overflow-hidden text-ellipsis whitespace-nowrap max-w-[150px]">
                          {courseForm.image ? 'Image Uploaded ✓' : 'Select Local File...'}
                        </span>
                        <span className="material-symbols-outlined text-black/20 group-hover:text-indigo-600">upload_file</span>
                      </div>
                   </div>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-2">Specialization Category</label>
                   <select className="w-full bg-gray-50 p-5 rounded-2xl border border-black/5 font-bold focus:bg-white transition-all outline-none" value={courseForm.category} onChange={e => setCourseForm({...courseForm, category: e.target.value})}>
                      {['Engineering', 'AI & Data', 'Cloud', 'Security', 'Infrastructure', 'Leadership'].map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-2">Zoom / Live Session Link</label>
                   <input placeholder="https://zoom.us/j/..." className="w-full bg-gray-50 p-5 rounded-2xl border border-black/5 font-bold focus:bg-white transition-all outline-none" value={courseForm.zoomLink} onChange={e => setCourseForm({...courseForm, zoomLink: e.target.value})} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-black/30 ml-2">PDF Note / Resource URL</label>
                   <input placeholder="https://drive.google.com/..." className="w-full bg-gray-50 p-5 rounded-2xl border border-black/5 font-bold focus:bg-white transition-all outline-none" value={courseForm.pdfNoteUrl} onChange={e => setCourseForm({...courseForm, pdfNoteUrl: e.target.value})} />
                </div>
                <div className="space-y-2 flex items-center justify-between p-5 bg-gray-50 rounded-2xl border border-black/5">
                   <div>
                     <label className="text-[10px] font-black uppercase tracking-widest text-black/30 block mb-1">Live Status</label>
                     <p className="text-[9px] font-bold text-indigo-600 uppercase">Toggle Broadcast</p>
                   </div>
                   <input 
                     type="checkbox" 
                     className="w-6 h-6 accent-indigo-600" 
                     checked={courseForm.isLiveActive} 
                     onChange={e => setCourseForm({...courseForm, isLiveActive: e.target.checked})} 
                   />
                </div>
                <div className="flex gap-2 items-end">
                   <button type="submit" className="flex-1 bg-black text-white py-5 rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] hover:bg-zinc-800 transition-all active:scale-95 shadow-xl">
                    {editingId ? 'Push Update' : 'Initialize Track'}
                  </button>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setCourseForm({title:'', price:'', category:'Engineering', image:'', instructor:'', zoomLink:'', pdfNoteUrl:'', isLiveActive:false}); }} className="bg-gray-100 p-5 rounded-2xl hover:bg-gray-200 transition-colors"><span className="material-symbols-outlined">close</span></button>
                  )}
                </div>
             </form>
          </div>

          {courses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {courses.map((c: any) => (
                <div key={c._id} className="bg-white p-8 rounded-[2.5rem] border border-black/5 flex flex-col group hover:shadow-[0_40px_80px_rgba(0,0,0,0.08)] transition-all">
                  <div className="aspect-4/3 rounded-[1.75rem] overflow-hidden mb-8 bg-gray-100 relative">
                    <img src={c.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt={c.title} />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest">#{c.category}</div>
                  </div>
                  <div className="flex-1 px-2">
                    <h4 className="font-headline text-2xl font-black uppercase leading-tight mb-4 group-hover:text-indigo-600 transition-colors">{c.title}</h4>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="flex items-center gap-2 opacity-40">
                        <span className="material-symbols-outlined text-sm">person</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest">{c.instructor}</span>
                      </div>
                      {c.isLiveActive && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-600 rounded-full border border-red-100">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
                          <span className="text-[9px] font-black uppercase tracking-widest">Live</span>
                        </div>
                      )}
                      {c.pdfNoteUrl && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100">
                          <span className="material-symbols-outlined text-[10px]">description</span>
                          <span className="text-[9px] font-black uppercase tracking-widest">Notes</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-6 border-t border-black/5 px-2">
                    <div className="font-black text-xl tracking-tighter">{c.price}</div>
                    <div className="flex gap-2">
                      <button onClick={() => { setEditingId(c._id); setCourseForm(c); }} className="p-3 hover:bg-indigo-50 text-indigo-600 rounded-xl transition-colors"><span className="material-symbols-outlined text-lg">edit_note</span></button>
                      <button onClick={() => handleDeleteCourse(c._id)} className="p-3 hover:bg-red-50 text-red-600 rounded-xl transition-colors"><span className="material-symbols-outlined text-lg">delete_sweep</span></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-20 text-center bg-white rounded-[3rem] border border-black/5">
                <span className="material-symbols-outlined text-5xl text-black/5 mb-4">library_books</span>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-black/20">No tracks initialized in catalog</p>
            </div>
          )}
        </div>
      )}

      {/* REVENUE TAB */}
      {activeTab === 'revenue' && (
        <div className="space-y-12">
           <div className="bg-black text-white p-20 rounded-[5rem] text-center shadow-[0_60px_120px_rgba(79,70,229,0.2)] relative overflow-hidden">
              <div className="absolute top-[-20%] left-[-10%] w-96 h-96 bg-indigo-500 rounded-full blur-[150px] opacity-20"></div>
              <div className="absolute bottom-[-20%] right-[-10%] w-96 h-96 bg-indigo-500 rounded-full blur-[150px] opacity-20"></div>
              
              <h2 className="text-[12px] font-black uppercase tracking-[0.6em] mb-10 text-indigo-400">Total System Valuation</h2>
              <div className="text-8xl md:text-[10rem] font-headline font-black tracking-tighter mb-8 leading-none">
                 <span className="text-indigo-500">₹</span>{(stats?.revenue || 0).toLocaleString()}
              </div>
              <div className="flex flex-col md:flex-row items-center justify-center gap-12 mt-16 pt-16 border-t border-white/5">
                 <div className="text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">Total Enrollments</p>
                    <p className="text-3xl font-black">{stats?.students || 0}</p>
                 </div>
                 <div className="w-px h-12 bg-white/10 hidden md:block"></div>
                 <div className="text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">Track Density</p>
                    <p className="text-3xl font-black">{stats?.courses || 0}</p>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* TEACHERS TAB */}
      {activeTab === 'teachers' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
           {teachers.length > 0 ? (
             teachers.map((t: any) => (
              <div key={t._id} className="bg-white p-8 rounded-[3rem] border border-black/5 flex flex-col items-center text-center group hover:shadow-xl transition-all">
                  <div className="w-20 h-20 rounded-2rem bg-black text-white flex items-center justify-center font-black text-3xl uppercase mb-6 group-hover:bg-indigo-600 transition-colors shadow-2xl">{t.name ? t.name[0] : 'T'}</div>
                  <h4 className="font-headline text-xl font-black uppercase leading-tight mb-2">{t.name || 'Unnamed Teacher'}</h4>
                  <p className="text-[11px] text-black/30 font-black tracking-widest mb-6 lowercase">{t.email}</p>
                  <div className="mt-auto pt-6 border-t border-black/5 w-full">
                    <p className="text-[9px] font-black uppercase text-black/30 mb-2 tracking-widest">Active Specialization</p>
                    <div className="flex items-center justify-between gap-4">
                      <div className="bg-indigo-50 text-indigo-600 inline-block px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                        {t.assignedCourseTitle || "General Hub"}
                      </div>
                      <button 
                        onClick={() => handleDeleteTeacher(t._id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  </div>
              </div>
             ))
           ) : (
             <div className="col-span-full p-20 text-center bg-white rounded-[3rem] border border-black/5">
                <span className="material-symbols-outlined text-5xl text-black/5 mb-4">engineering</span>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-black/20">No instructor credentials found</p>
             </div>
           )}
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div>Loading Registry...</div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}

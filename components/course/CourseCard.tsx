'use client';

import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { Course } from '@/types';

interface CourseCardProps {
  course: Course;
  onAddToCart?: (title: string) => void;
  isEnrolled?: boolean;
  isLiveEnabled?: boolean;
}

export function CourseCard({ 
  course, 
  onAddToCart, 
  isEnrolled = false, 
  isLiveEnabled = false 
}: CourseCardProps) {
  const router = useRouter();
  const { addToCart } = useCart();

  const handleBuyNow = () => {
    addToCart({ ...course, rating: String(course.rating) } as any);
    router.push('/student/checkout');
  };

  const handleAddToCart = () => {
    addToCart({ ...course, rating: String(course.rating) } as any);
    if (onAddToCart) onAddToCart(course.title);
  };

  const handleLiveJoin = () => {
    if (course.zoomLink) {
      window.open(course.zoomLink, '_blank');
    } else {
      alert("Teacher has not configured the zoom link yet.");
    }
  };

  const handleDownloadNotes = () => {
    if (course.pdfNoteUrl) {
      window.open(course.pdfNoteUrl, '_blank');
    } else {
      alert("Teacher has not uploaded the notes yet.");
    }
  };

  return (
    <div className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:translate-y-[-8px] transition-all duration-500 border border-black/5 flex flex-col">
      <div className="aspect-video relative overflow-hidden">
        <img
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 shadow-inner"
          src={course.image}
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2 items-start">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-[10px] font-black tracking-widest uppercase rounded-full shadow-sm">
            {course.category}
          </span>
          {isLiveEnabled ? (
            <span className="px-3 py-1 bg-red-600/90 text-white backdrop-blur-md text-[10px] font-black tracking-widest uppercase rounded-full shadow-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
              Live Now
            </span>
          ) : course.liveSchedule ? (
            <span className="px-3 py-1 bg-black/50 text-white/90 backdrop-blur-md text-[10px] font-black tracking-widest uppercase rounded-full shadow-sm flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[12px]">schedule</span>
              {course.liveSchedule}
            </span>
          ) : null}
        </div>
      </div>
      
      <div className="p-6 md:p-8 flex flex-col flex-1">
        <div className="flex flex-col gap-1 mb-4">
          <span className="text-[10px] font-black tracking-[0.1em] uppercase text-indigo-600">{course.instructor}</span>
          <h3 className="font-headline text-lg font-black leading-tight text-black line-clamp-2 uppercase tracking-tight">
            {course.title}
          </h3>
        </div>
        
        <div className="flex items-center justify-between mb-8 mt-auto pt-4 border-t border-black/5">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-amber-500 text-sm">star</span>
            <span className="font-black text-xs">{course.rating}</span>
            <span className="text-black/30 text-[10px] ml-1">({course.students})</span>
          </div>
          <div className="text-lg font-black text-black">{course.price}</div>
        </div>
        
        {/* Course Duration Section */}
        <div className="mb-6 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/20 flex items-center gap-4 transition-all hover:bg-indigo-50">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-100">
            <span className="material-symbols-outlined text-white text-[18px]">calendar_today</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600/70 leading-none mb-1">Course Duration</span>
            <span className="text-sm font-black text-black leading-none">6 Months Only</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            {!isEnrolled ? (
              <>
                <button 
                  onClick={handleBuyNow}
                  className="flex-1 py-4 bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black/80 transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2 leading-none"
                >
                  Buy Now
                </button>
                <button 
                  onClick={handleAddToCart}
                  className="p-4 border border-black/10 text-black rounded-xl hover:bg-gray-50 transition-all active:scale-95 flex items-center justify-center"
                >
                  <span className="material-symbols-outlined">add_shopping_cart</span>
                </button>
              </>
            ) : (
              <button 
                onClick={() => router.push('/student/my-courses')}
                className="flex-1 py-4 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2 leading-none"
              >
                Go to Dashboard
              </button>
            )}
          </div>
          
          {isEnrolled && (
            <div className="flex gap-2">
              <button 
                disabled={!isLiveEnabled}
                onClick={handleLiveJoin}
                className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 leading-none ${
                  isLiveEnabled 
                    ? 'bg-red-600 text-white hover:bg-red-700 active:scale-95' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined text-sm">videocam</span>
                Live Session
              </button>
              <button
                onClick={handleDownloadNotes}
                disabled={!course.pdfNoteUrl}
                className={`flex-1 py-4 font-bold uppercase tracking-widest rounded-xl transition-all text-[10px] flex items-center justify-center gap-2 ${
                  course.pdfNoteUrl 
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 active:scale-95 shadow-sm' 
                    : 'bg-gray-100 text-gray-400 border border-black/5 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
                {course.pdfNoteUrl ? 'Notes' : 'No Notes'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

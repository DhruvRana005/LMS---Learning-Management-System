'use client';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[9999] bg-white/80 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-500">
      <div className="relative">
        {/* Pulsing Branding Orb */}
        <div className="w-24 h-24 bg-black rounded-full animate-ping opacity-10 blur-xl"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
      
      <div className="mt-8 flex flex-col items-center gap-2">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-black/40 animate-pulse">
          Synchronizing Workspace
        </p>
        <div className="w-32 h-1 bg-black/5 rounded-full overflow-hidden">
          <div className="h-full bg-black/40 w-1/3 animate-progress origin-left">
          </div>
        </div>
      </div>
    </div>
  );
}

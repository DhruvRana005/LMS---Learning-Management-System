'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center selection:bg-black selection:text-white">
      <div className="relative mb-12">
        <h1 className="font-headline text-[12rem] md:text-[20rem] font-black leading-none tracking-tighter opacity-5 select-none">
          404
        </h1>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="material-symbols-outlined text-6xl text-red-500 mb-4 animate-bounce">location_off</span>
          <h2 className="font-headline text-4xl md:text-5xl font-black uppercase tracking-tight text-black">
            Coordinate Lost
          </h2>
        </div>
      </div>

      <div className="max-w-md space-y-6">
        <p className="text-black/40 font-bold uppercase tracking-widest text-xs leading-loose">
          The module you are attempting to access has been deindexed or moved beyond the current architectural reach of this hub.
        </p>

        <div className="pt-8">
          <Link 
            href="/"
            className="inline-flex items-center gap-4 bg-black text-white px-10 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-zinc-800 transition-all active:scale-95 shadow-2xl shadow-gray-200"
          >
            <span className="material-symbols-outlined text-sm">home</span>
            Return to Core
          </Link>
        </div>
      </div>

      <div className="mt-32 pt-8 border-t border-black/5 w-full max-w-xs opacity-20">
        <p className="text-[10px] font-black uppercase tracking-[0.4em]">System Error: NULL_REF</p>
      </div>
    </div>
  );
}

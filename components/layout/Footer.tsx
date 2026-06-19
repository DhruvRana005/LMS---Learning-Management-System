export function Footer() {
  return (
    <footer className="w-full border-t border-black/5 bg-gray-50">
      <div className="flex flex-col md:flex-row justify-between items-center py-16 px-8 max-w-7xl mx-auto gap-8">
        <div className="text-center md:text-left">
          <div className="text-2xl font-black text-black mb-3 tracking-tighter uppercase">ArchitectCurator</div>
          <div className="font-body text-[10px] font-black tracking-[0.2em] uppercase text-black/30">
            © 2024 ArchitectCurator IT. All rights reserved.
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-8 font-headline font-bold text-[10px] tracking-[0.2em] uppercase">
          <a className="text-black/40 hover:text-black transition-colors" href="#">Privacy Policy</a>
          <a className="text-black/40 hover:text-black transition-colors" href="#">Terms Service</a>
          <a className="text-black/40 hover:text-black transition-colors" href="/about">About Us</a>
          <a className="text-black/40 hover:text-black transition-colors" href="#">API Docs</a>
        </div>
      </div>
    </footer>
  );
}

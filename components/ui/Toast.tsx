import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  const router = useRouter();

  return (
    <AnimatePresence>
      {message && (
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-10 right-10 z-[100] bg-black text-white px-8 py-5 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/10"
        >
          <span className="material-symbols-outlined text-indigo-400">check_circle</span>
          <div className="flex flex-col">
            <span className="font-headline text-sm font-black tracking-tight">{message}</span>
            <span className="text-[10px] text-white/40 uppercase font-black tracking-widest">Added to your cart</span>
          </div>
          <button 
            onClick={() => router.push('/student/cart')} 
            className="ml-4 text-[10px] font-black uppercase text-indigo-400 border-b border-indigo-400 pb-0.5"
          >
            View Cart
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

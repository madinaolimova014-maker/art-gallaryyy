import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useGallery } from '../context/GalleryContext.tsx';

export function ToastHost() {
  const { toasts, dismissToast } = useGallery();

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[100] flex max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13.5px] shadow-lg backdrop-blur-md ${
              toast.tone === 'error'
                ? 'border-[#d8b4af] bg-[#f8ecea]/95 text-[#6d2f27] dark:border-[#6e3a34] dark:bg-[#2b1a18]/95 dark:text-[#f2c6c0]'
                : toast.tone === 'success'
                ? 'border-[#c4d1bf] bg-[#eef3ec]/95 text-[#30422d] dark:border-[#3e523b] dark:bg-[#1e261c]/95 dark:text-[#c9dfc4]'
                : 'border-[#d9d0c0] bg-[#f8f5ee]/95 text-[#2b2823] dark:border-[#383b32] dark:bg-[#1d1f1a]/95 dark:text-[#f0ebe0]'
            }`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

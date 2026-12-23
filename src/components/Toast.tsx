"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export function Toast({ message, onClose }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key="coming-soon-toast"
          initial={{ opacity: 0, y: -18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.96 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm w-[calc(100vw-2rem)] sm:w-auto"
        >
          <div className="bg-[#4cb4de]/80 p-[1.5px] pixel-shadow-dark">
            <div className="flex items-center gap-3 bg-[#091d45]/95 backdrop-blur-md px-4 py-3 text-[#f5f4e6]">
              <span
                className="h-2.5 w-2.5 shrink-0 bg-[#b5ec6e] shadow-[0_0_8px_rgba(181,236,110,0.85)]"
                aria-hidden="true"
              />
              <p className="font-[family-name:var(--font-mono-retro)] text-xs sm:text-[13px] leading-snug tracking-wide text-[#eaf4fc]">
                {message}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Dismiss notification"
                className="ml-1 shrink-0 p-1 text-[#89bce0] transition-colors hover:text-[#b5ec6e] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

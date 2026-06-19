'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

const BORDER_COLORS = {
  success: 'border-brand',
  error: 'border-l-[#C0392B]',
  info: 'border-l-[#185FA5]',
};

const ICON_COLORS = {
  success: 'text-brand',
  error: 'text-[#C0392B]',
  info: 'text-[#185FA5]',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type];
          return (
            <motion.div
              key={toast.id}
              initial={{ x: 120, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 120, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className={`pointer-events-auto flex items-start gap-3 bg-white border border-muted/20 ${BORDER_COLORS[toast.type]} border-l-4 rounded-lg shadow-lg px-4 py-3 min-w-[280px] max-w-[380px]`}
            >
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${ICON_COLORS[toast.type]}`} />
              <p className="font-sans text-ink flex-1 leading-snug">{toast.message}</p>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-muted hover:text-ink transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

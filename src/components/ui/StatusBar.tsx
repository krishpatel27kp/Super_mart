'use client';

import { motion } from 'framer-motion';
import { Check, ClipboardList, CheckCircle2, Wrench, Truck, Package } from 'lucide-react';

export type StatusType = 'received' | 'confirmed' | 'in_production' | 'shipped' | 'delivered' | 'cancelled';

const STATUS_STEPS: { key: StatusType; label: string; Icon: React.ElementType }[] = [
  { key: 'received',      label: 'Order Received', Icon: ClipboardList },
  { key: 'confirmed',     label: 'Confirmed',       Icon: CheckCircle2  },
  { key: 'in_production', label: 'In Production',   Icon: Wrench        },
  { key: 'shipped',       label: 'Shipped',         Icon: Truck         },
  { key: 'delivered',     label: 'Delivered',       Icon: Package       },
];

interface StatusBarProps {
  status: StatusType;
}

export default function StatusBar({ status }: StatusBarProps) {
  const currentIndex = STATUS_STEPS.findIndex(s => s.key === status);

  return (
    <div className="w-full py-2">
      {/* ─── DESKTOP (horizontal) ─── */}
      <div className="hidden sm:flex items-start justify-between relative">
        {/* Background dashed track */}
        <div className="absolute top-[17px] left-[8%] right-[8%] h-[2px] border-t-2 border-dashed border-brand-muted/40 z-0" />

        {/* Solid progress fill */}
        {currentIndex > 0 && (
          <div
            className="absolute top-[17px] left-[8%] h-[2px] bg-brand z-0 transition-all duration-700"
            style={{ width: `${(currentIndex / (STATUS_STEPS.length - 1)) * 84}%` }}
          />
        )}

        {STATUS_STEPS.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent   = index === currentIndex;
          const isPending   = index > currentIndex;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center gap-2 flex-1">
              {/* Circle */}
              <div className="relative flex items-center justify-center">
                {/* Pulse ring for active step */}
                {isCurrent && (
                  <motion.div
                    className="absolute -/30"
                    style={{ width: 36, height: 36 }}
                    animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isCompleted ? 'bg-brand text-white' :
                    isCurrent   ? 'bg-brand text-white shadow-md' :
                                  'bg-brand-muted/30 text-muted'
                  }`}
                >
                  {isCompleted
                    ? <Check className="w-4 h-4" strokeWidth={3} />
                    : <step.Icon className="w-4 h-4" />
                  }
                </div>
              </div>

              {/* Label */}
              <span
                className={`font-mono text-[10px] text-center leading-tight tracking-tight transition-colors duration-300 ${
                  isCompleted || isCurrent ? 'text-brand font-semibold' : 'text-muted'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* ─── MOBILE (vertical) ─── */}
      <div className="flex sm:hidden flex-col gap-0 relative">
        {/* Dashed background track */}
        <div className="absolute left-[17px] top-5 bottom-5 w-[2px] border-l-2 border-dashed border-brand-muted/40 z-0" />

        {/* Solid progress fill */}
        {currentIndex > 0 && (
          <div
            className="absolute left-[17px] top-5 w-[2px] bg-brand z-0 transition-all duration-700"
            style={{ height: `${(currentIndex / (STATUS_STEPS.length - 1)) * 100}%` }}
          />
        )}

        {STATUS_STEPS.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent   = index === currentIndex;
          const isPending   = index > currentIndex;

          return (
            <div key={step.key} className="relative z-10 flex items-center gap-4 py-3">
              {/* Circle */}
              <div className="relative flex items-center justify-center shrink-0">
                {isCurrent && (
                  <motion.div
                    className="absolute -/30"
                    style={{ width: 36, height: 36 }}
                    animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isCompleted ? 'bg-brand text-white' :
                    isCurrent   ? 'bg-brand text-white shadow-md' :
                                  'bg-brand-muted/30 text-muted'
                  }`}
                >
                  {isCompleted
                    ? <Check className="w-4 h-4" strokeWidth={3} />
                    : <step.Icon className="w-4 h-4" />
                  }
                </div>
              </div>

              {/* Label */}
              <span
                className={`font-mono text-[12px] leading-tight tracking-tight transition-colors duration-300 ${
                  isCompleted || isCurrent ? 'text-brand font-semibold' : 'text-muted'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

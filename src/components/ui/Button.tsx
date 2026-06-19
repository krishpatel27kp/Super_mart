// src/components/ui/Button.tsx
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import React from 'react';

const buttonVariants = cva(
  // Base — pill shaped, bold, natural motion
  'inline-flex items-center justify-center gap-2 rounded-full font-display font-bold tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5D7052]/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-95',
  {
    variants: {
      variant: {
        primary:
          'bg-[#5D7052] text-[#F3F4F1] shadow-[0_4px_20px_-2px_rgba(93,112,82,0.20)] hover:bg-[#3E5038] hover:scale-105 hover:shadow-[0_6px_24px_-4px_rgba(93,112,82,0.30)]',
        outline:
          'border-2 border-[#C18C5D] text-[#C18C5D] bg-transparent hover:bg-[rgba(193,140,93,0.08)] hover:scale-105',
        accent:
          'bg-[#E6DCCD] text-[#4A4A40] hover:bg-[#DED8CF] hover:scale-105 shadow-[0_4px_20px_-2px_rgba(222,216,207,0.40)]',
        ghost:
          'text-[#5D7052] bg-transparent hover:bg-[rgba(93,112,82,0.08)]',
        danger:
          'bg-[#A85448] text-white hover:bg-[#8B3A30] hover:scale-105 shadow-[0_4px_20px_-2px_rgba(168,84,72,0.20)]',
        agent:
          'bg-[#3E5038] text-[#F3F4F1] hover:bg-[#5D7052] hover:scale-105 shadow-[0_4px_20px_-2px_rgba(62,80,56,0.25)]',
        clay:
          'bg-[#C18C5D] text-white hover:bg-[#A8753E] hover:scale-105 shadow-[0_6px_24px_-4px_rgba(193,140,93,0.30)]',
      },
      size: {
        sm:   'h-10 px-6 text-sm',
        md:   'h-12 px-8 text-sm',
        lg:   'h-14 px-10 text-base',
        icon: 'h-12 w-12',
        // Legacy pixel sizes for backward compat
        '40': 'h-10 px-4 text-xs',
        '48': 'h-12 px-6 text-sm',
        '56': 'h-14 px-8 text-base',
        '64': 'h-16 px-10 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'accent' | 'ghost' | 'danger' | 'agent' | 'clay' | null;
  size?: 'sm' | 'md' | 'lg' | 'icon' | '40' | '48' | '56' | '64' | null;
  pill?: boolean | null;
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, pill, isLoading, children, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {!isLoading && children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };

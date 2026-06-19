// src/components/ui/Badge.tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-12 py-2 text-10 font-bold uppercase tracking-widest transition-colors focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-brand text-white hover:bg-brand/80",
        secondary: "border-transparent bg-surface-2 text-ink hover:bg-ink/10",
        destructive: "border-transparent bg-danger text-white hover:bg-danger/80",
        outline: "text-ink border-ink/10",
        accent: "border-transparent bg-brand-pale text-brand hover:bg-brand-pale/80",
        agent: "border-transparent bg-brand-dark text-white shadow-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "accent" | "agent" | null;
}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { badgeVariants }

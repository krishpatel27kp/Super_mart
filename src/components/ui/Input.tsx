// src/components/ui/Input.tsx
import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          // Organic: pill-shaped, semi-transparent bg reveals grain texture
          // Soft timber border, moss focus ring (not harsh outline)
          "flex h-12 w-full rounded-full border border-[#DED8CF] bg-white/50 px-5 py-3 text-sm font-medium text-[#2C2C24] ring-offset-[#FDFCF8] placeholder:text-[#78786C]/50 transition-all duration-300",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5D7052]/30 focus-visible:ring-offset-2 focus-visible:border-[#5D7052]/40",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }

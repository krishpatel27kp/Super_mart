// src/components/ui/Accordion.tsx
"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface AccordionItemProps {
  title: string
  children: React.ReactNode
  className?: string
  icon?: React.ReactNode
}

const AccordionItem = ({ title, children, className, icon }: AccordionItemProps) => {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <div className={cn("border-b border-charcoal/10 overflow-hidden", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between py-24 text-left outline-none"
      >
        <div className="flex items-center space-x-16">
          {icon && <div className="text-primary">{icon}</div>}
          <span className="font-display text-20 font-bold text-primary">{title}</span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <ChevronDown className="text-primary/50" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className="pb-24 text-16 text-charcoal/70 leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const Accordion = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return <div className={cn("space-y-4", className)}>{children}</div>
}

export { Accordion, AccordionItem }

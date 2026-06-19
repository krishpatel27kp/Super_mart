'use client'

import { motion, useMotionValue, useSpring, useTransform, MotionValue } from 'framer-motion'
import { useEffect, useState } from 'react'

const BUBBLES = [
  { id: 1, left: '7%', size: 6, duration: 12, delay: 0, opacity: 0.12 },
  { id: 2, left: '18%', size: 12, duration: 15, delay: 2, opacity: 0.10 },
  { id: 3, left: '28%', size: 5, duration: 11, delay: 4, opacity: 0.14 },
  { id: 4, left: '38%', size: 15, duration: 18, delay: 1, opacity: 0.08 },
  { id: 5, left: '50%', size: 7, duration: 13, delay: 3, opacity: 0.12 },
  { id: 6, left: '62%', size: 18, duration: 16, delay: 5, opacity: 0.06, blur: 1.5 },
  { id: 7, left: '72%', size: 5, duration: 10, delay: 1.5, opacity: 0.14 },
  { id: 8, left: '82%', size: 10, duration: 19, delay: 3.5, opacity: 0.09 },
  { id: 9, left: '90%', size: 22, duration: 12, delay: 4.5, opacity: 0.05, blur: 2.5 },
  { id: 10, left: '96%', size: 6, duration: 14, delay: 1, opacity: 0.12 },
]

function SingleBubble({ bubble, springX, springY }: { bubble: any, springX: MotionValue, springY: MotionValue }) {
  const parallaxFactor = (bubble.size / 15) * 60
  const tx = useTransform(springX, (v: number) => v * parallaxFactor)
  const ty = useTransform(springY, (v: number) => v * -parallaxFactor)

  return (
    <motion.div
      initial={{ y: '110vh', opacity: 0, scale: 0.5 }}
      animate={{ 
        y: '-20vh',
        opacity: [0, bubble.opacity, bubble.opacity, 0],
        x: [0, 15, -15, 0, 10, -10, 0], // Wobble as it rises
        scale: [0.5, 1, 1, 0.8],
      }}
      transition={{
        duration: bubble.duration,
        repeat: Infinity,
        ease: "linear",
        delay: bubble.delay,
      }}
      style={{
        position: 'absolute',
        left: bubble.left,
        x: tx,
        y: ty,
        filter: `blur(${bubble.blur || 0.8}px)`,
        width: bubble.size,
        height: bubble.size,
        borderRadius: '9999px',
        background: `radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4), var(--brand-light))`,
        boxShadow: '0 0 10px rgba(255, 255, 255, 0.2)',
        mixBlendMode: 'overlay',
      }}
    />
  )
}

export function WaterBubbles() {
  const [isMobile, setIsMobile] = useState(false)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springX = useSpring(mouseX, { stiffness: 20, damping: 15 })
  const springY = useSpring(mouseY, { stiffness: 20, damping: 15 })

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set((e.clientX / window.innerWidth - 0.5) * 0.5)
      mouseY.set((e.clientY / window.innerHeight - 0.5) * 0.5)
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => {
      window.removeEventListener('resize', checkMobile)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [mouseX, mouseY])

  const bubbles = isMobile ? BUBBLES.slice(0, 5) : BUBBLES

  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
      {bubbles.map((bubble) => (
        <SingleBubble key={bubble.id} bubble={bubble} springX={springX} springY={springY} />
      ))}
    </div>
  )
}

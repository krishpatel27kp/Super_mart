'use client'

import { motion, useScroll, useTransform, useSpring, useMotionValue, MotionValue } from 'framer-motion'
import { useEffect, useState, useRef } from 'react'

const LEAF_PATH = "M12 2 C12 2 4 8 4 14 C4 18.4 7.6 22 12 22 C16.4 22 20 18.4 20 14 C20 8 12 2 12 2Z"

const LEAVES = [
  { id: 1, left: '5%', top: '10%', size: 16, duration: 18, delay: 0, opacity: 0.15, rotate: 45, xOffset: 40 },
  { id: 2, left: '15%', top: '45%', size: 12, duration: 22, delay: 2, opacity: 0.12, rotate: -25, xOffset: -30 },
  { id: 3, left: '28%', top: '15%', size: 28, duration: 25, delay: 5, opacity: 0.18, rotate: 60, xOffset: 50 },
  { id: 4, left: '42%', top: '75%', size: 10, duration: 20, delay: 1, opacity: 0.10, rotate: -40, xOffset: -20 },
  { id: 5, left: '60%', top: '25%', size: 20, duration: 24, delay: 3, opacity: 0.14, rotate: 15, xOffset: 35 },
  { id: 6, left: '75%', top: '65%', size: 14, duration: 21, delay: 6, opacity: 0.12, rotate: -55, xOffset: -45 },
  { id: 7, left: '88%', top: '20%', size: 24, duration: 26, delay: 4, opacity: 0.16, rotate: 30, xOffset: 60 },
  { id: 8, left: '95%', top: '50%', size: 12, duration: 23, delay: 7, opacity: 0.10, rotate: -15, xOffset: -25 },
]

function SingleLeaf({ leaf, springX, springY }: { leaf: any, springX: MotionValue, springY: MotionValue }) {
  const parallaxFactor = (leaf.size / 30) * 100
  const tx = useTransform(springX, (v: number) => v * parallaxFactor)
  const ty = useTransform(springY, (v: number) => v * parallaxFactor)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ 
        opacity: [0, leaf.opacity, leaf.opacity, 0],
        scale: [0.8, 1, 1, 0.8],
        y: [0, -40, 0, -30, 0],
        x: [0, leaf.xOffset, 0, -leaf.xOffset / 2, 0],
        rotate: [leaf.rotate, leaf.rotate + 20, leaf.rotate - 10, leaf.rotate + 5, leaf.rotate],
      }}
      transition={{
        duration: leaf.duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay: leaf.delay,
      }}
      style={{
        position: 'absolute',
        left: leaf.left,
        top: leaf.top,
        x: tx,
        y: ty,
      }}
    >
      <svg
        className="text-brand fill-current"
        style={{
          width: leaf.size,
          height: leaf.size,
          filter: 'blur(0.8px)',
          transform: 'translateZ(0)',
        }}
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={LEAF_PATH} />
      </svg>
    </motion.div>
  )
}

export function FloatingLeaves() {
  const [isMobile, setIsMobile] = useState(false)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springX = useSpring(mouseX, { stiffness: 30, damping: 20 })
  const springY = useSpring(mouseY, { stiffness: 30, damping: 20 })

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)

    const handleMouseMove = (e: MouseEvent) => {
      // Gentle parallax effect
      mouseX.set((e.clientX / window.innerWidth - 0.5) * 0.8)
      mouseY.set((e.clientY / window.innerHeight - 0.5) * 0.8)
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => {
      window.removeEventListener('resize', checkMobile)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [mouseX, mouseY])

  const leaves = isMobile ? LEAVES.slice(0, 4) : LEAVES

  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
      {leaves.map((leaf) => (
        <SingleLeaf key={leaf.id} leaf={leaf} springX={springX} springY={springY} />
      ))}
    </div>
  )
}

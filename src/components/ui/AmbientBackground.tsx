'use client'

import React from 'react'
import { FloatingLeaves } from './FloatingLeaves'
import { WaterBubbles } from './WaterBubbles'
import { motion } from 'framer-motion'

export function AmbientBackground() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
      
      {/* 1. Base Layer — Deep Multi-Tone Gradient */}
      <div className="absolute inset-0 bg-[#FBFDFA]" />
      <div className="absolute inset-0 bg-gradient-to-tr from-brand-pale/15 via-transparent to-brand-pale/10 opacity-60" />

      {/* 2. Floating Elements Layer */}
      <FloatingLeaves />
      <WaterBubbles />

      {/* 3. Deep Ambient Glows — Slowly pulsing organic shapes */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div 
          animate={{ 
            scale: [1, 1.25, 1], 
            opacity: [0.08, 0.15, 0.08],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute w-[900px] h-[900px] bg-brand-pale rounded-full blur-[180px] top-[-30%] left-[-15%]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.4, 1.1, 1.4], 
            opacity: [0.1, 0.2, 0.1],
            x: [0, -40, 0],
            y: [0, 60, 0]
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute w-[700px] h-[700px] bg-brand-pale/60 rounded-full blur-[160px] bottom-[-20%] right-[-10%]" 
        />
      </div>

      {/* 4. Fine Grain Texture Overlay (Paper-like feel) */}
      <div 
        className="absolute inset-0 opacity-[0.05] grayscale contrast-125"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* 5. Edge vignette */}
      <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(30,54,34,0.02)] pointer-events-none" />
    </div>
  )
}

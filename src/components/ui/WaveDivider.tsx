'use client'

import { motion } from 'framer-motion'

export function WaveDivider() {
  return (
    <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] pointer-events-none z-0 select-none" aria-hidden="true">
      <div className="relative w-[calc(110%)] h-[90px] -left-[5%]">

        {/* Layer 1 — Background Wave (Slowest) — moss tint */}
        <motion.svg
          className="absolute bottom-0 w-full h-[65px] opacity-15"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          style={{ fill: '#5D7052' }}
          animate={{ x: [-20, 20, -20] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M0,40 C180,80 360,0 540,40 C720,80 900,0 1080,40 C1260,80 1350,20 1440,40 L1440,80 L0,80 Z" />
        </motion.svg>

        {/* Layer 2 — Mid Wave — clay tint */}
        <motion.svg
          className="absolute bottom-0 w-full h-[72px] opacity-20"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          style={{ fill: '#C18C5D' }}
          animate={{ x: [20, -20, 20] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M0,55 C240,20 480,70 720,45 C960,20 1200,65 1440,50 L1440,80 L0,80 Z" />
        </motion.svg>

        {/* Layer 3 — Foreground Wave (matches next section background) */}
        <motion.svg
          className="absolute bottom-0 w-full h-[82px]"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          style={{ fill: '#F7F4EF' }}
          animate={{ x: [-30, 30, -30], y: [0, 5, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M0,40 C360,100 720,10 1080,70 C1240,100 1380,50 1440,40 L1440,80 L0,80 Z" />
        </motion.svg>

      </div>
    </div>
  )
}

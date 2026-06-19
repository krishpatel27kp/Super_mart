'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Leaf } from 'lucide-react';

export default function Preloader() {
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => { setLoading(false); }, 1600);
    return () => clearTimeout(timer);
  }, []);

  // Don't render anything before mount to prevent SSR ghost content
  if (!mounted) return null;

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: 'easeInOut' } }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
          style={{ background: '#FDFCF8' }}
        >
          {/* Ambient blobs on preloader */}
          <div
            className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(93,112,82,0.14) 0%, transparent 70%)',
              filter: 'blur(80px)',
              borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%',
            }}
          />
          <div
            className="absolute bottom-[-10%] right-[-5%] w-[35%] h-[40%] pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(193,140,93,0.10) 0%, transparent 70%)',
              filter: 'blur(100px)',
              borderRadius: '40% 60% 70% 30% / 40% 70% 30% 60%',
            }}
          />

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.8, 1.1, 1], opacity: 1 }}
            transition={{ duration: 1.2, times: [0, 0.6, 1], ease: 'easeOut' }}
            className="flex flex-col items-center"
          >
            {/* Blob-shaped icon container */}
            <div className="relative mb-8">
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-[-16px] -z-10"
                style={{
                  background: 'rgba(93,112,82,0.15)',
                  filter: 'blur(20px)',
                  borderRadius: '60% 40% 50% 50% / 50% 50% 40% 60%',
                }}
              />
              <div
                className="w-16 h-16 flex items-center justify-center text-white"
                style={{
                  background: '#5D7052',
                  borderRadius: '60% 40% 50% 50% / 50% 50% 40% 60%',
                  boxShadow: '0 8px 24px -4px rgba(93,112,82,0.30)',
                }}
              >
                <Leaf className="w-8 h-8" />
              </div>
            </div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="text-center"
            >
              <h1
                className="font-display tracking-tight mb-1.5"
                style={{ color: '#2C2C24', fontSize: '24px', fontWeight: 700 }}
              >
                Eco Water Bottle
              </h1>
              <p
                className="font-body text-[11px] uppercase tracking-[0.30em]"
                style={{ color: '#78786C' }}
              >
                Sustainable Hydration
              </p>
            </motion.div>
          </motion.div>

          {/* Progress bar — organic pill shape */}
          <motion.div
            className="absolute bottom-14 overflow-hidden"
            style={{
              width: '160px',
              height: '3px',
              borderRadius: '9999px',
              background: 'rgba(222,216,207,0.50)',
            }}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1.8, ease: 'easeInOut' }}
              style={{ width: '100%', height: '100%', background: '#5D7052', borderRadius: '9999px' }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

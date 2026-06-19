'use client';

import { motion, useScroll, useTransform, Variants } from 'framer-motion';
import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, ArrowRight, Leaf, ShoppingBag } from 'lucide-react';
import { WaveDivider } from '@/components/ui/WaveDivider';

export default function HeroSection() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30, scale: 0.96 },
    visible: {
      opacity: 1, y: 0, scale: 1,
      transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const floatTransition = {
    duration: 6, repeat: Infinity, ease: 'easeInOut',
  } as const;

  return (
    <section
      ref={heroRef}
      className="w-full pt-32 pb-48 flex flex-col items-center relative overflow-hidden"
      style={{ background: '#FDFCF8' }}
    >
      {/* ── Organic Blob Background ──────────────────────────────── */}
      <motion.div style={{ y: backgroundY }} className="absolute inset-0 z-0 overflow-hidden">
        {/* Moss Green Blob — top left */}
        <motion.div
          animate={{ scale: [1, 1.06, 1], rotate: [0, 3, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-[15%] -left-[10%] w-[55%] h-[55%] blob-animate"
          style={{
            background: 'radial-gradient(circle at 40% 40%, rgba(93,112,82,0.18) 0%, rgba(93,112,82,0.05) 60%, transparent 80%)',
            filter: 'blur(80px)',
            borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%',
          }}
        />
        {/* Clay / Terracotta Blob — bottom right */}
        <motion.div
          animate={{ scale: [1, 1.05, 1], rotate: [0, -4, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[55%] blob-animate-slow"
          style={{
            background: 'radial-gradient(circle at 60% 60%, rgba(193,140,93,0.14) 0%, rgba(230,220,205,0.06) 60%, transparent 80%)',
            filter: 'blur(100px)',
            borderRadius: '40% 60% 70% 30% / 40% 70% 30% 60%',
          }}
        />
      </motion.div>

      {/* ── Content ── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ y: contentY }}
        className="w-full max-w-[1000px] px-6 flex flex-col items-center text-center relative z-20"
      >
        {/* Trust Badge */}
        <motion.div
          variants={itemVariants}
          className="mb-8 p-1.5 pl-2 pr-5 rounded-full flex items-center gap-3 group hover:shadow-[0_4px_12px_-2px_rgba(93,112,82,0.15)] transition-all duration-500"
          style={{
            background: 'rgba(234,240,230,0.80)',
            border: '1px solid rgba(93,112,82,0.12)',
          }}
        >
          <span className="flex items-center justify-center w-7 h-7 bg-[#5D7052] rounded-full text-white shadow-[0_4px_12px_-2px_rgba(93,112,82,0.30)]">
            🛒
          </span>
          <span className="font-display text-[11px] font-bold text-[#5D7052] uppercase tracking-[0.15em]">
            Free shipping on orders above ₹499
          </span>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          variants={itemVariants}
          className="font-display text-[46px] sm:text-[68px] lg:text-[80px] font-bold text-[#2C2C24] leading-[1.05] tracking-tight max-w-[900px] mb-8"
        >
          {"Shop Smarter,".split(" ").map((word, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="inline-block mr-[0.2em]"
            >
              {word}
            </motion.span>
          ))}
          <br />
          <span className="text-[#5D7052] relative inline-block">
            {"Live Better.".split(" ").map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85 + i * 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block"
              >
                {word}
              </motion.span>
            ))}
            {/* Organic underline highlight */}
            <motion.span
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ delay: 1.6, duration: 1.2, ease: 'easeInOut' }}
              className="absolute bottom-2 left-0 h-3 -z-10 rounded-full"
              style={{ background: 'rgba(93,112,82,0.15)' }}
            />
          </span>
        </motion.h1>

        {/* Supporting Copy */}
        <motion.p
          variants={itemVariants}
          className="font-body text-[18px] sm:text-[21px] text-[#4A4A40] max-w-[660px] leading-relaxed mb-12 opacity-90"
        >
          Discover thousands of quality products at the best prices. Fast delivery, easy returns, secure payments.
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center gap-4 mb-16 w-full sm:w-auto"
        >
          <Link href="/products" className="w-full sm:w-auto">
            <button className="btn-primary w-full sm:w-auto min-w-[220px] h-14 flex items-center justify-center gap-2 text-[15px]">
              Shop Now
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
          <Link href="/products?category=all" className="w-full sm:w-auto">
            <button className="btn-outline w-full sm:w-auto min-w-[200px] h-14 flex items-center justify-center text-[15px]">
              View Categories
            </button>
          </Link>
        </motion.div>

        {/* Trust Indicators */}
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap items-center justify-center gap-8 mb-24"
        >
          {["Free delivery above ₹499", "Easy 7-day returns", "Secure Razorpay payments"].map((text, i) => (
            <div key={i} className="flex items-center gap-2.5 group cursor-default">
              <div className="w-6 h-6 rounded-full bg-[#EAF0E6] flex items-center justify-center group-hover:bg-[#5D7052] group-hover:scale-110 transition-all duration-300">
                <Check className="w-3 h-3 text-[#5D7052] group-hover:text-white transition-colors" />
              </div>
              <span className="font-body text-[12px] font-semibold text-[#78786C] uppercase tracking-[0.1em]">
                {text}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Showcase Area */}
        <motion.div variants={itemVariants} className="w-full relative px-4">
          <div
            className="border rounded-[3rem] p-8 sm:p-14 flex items-end justify-center gap-8 sm:gap-16 overflow-hidden group/showcase relative"
            style={{
              background: 'linear-gradient(135deg, #F7F4EF 0%, #FDFCF8 50%, #F0EBE5 100%)',
              borderColor: 'rgba(222,216,207,0.60)',
              boxShadow: '0 40px 100px -20px rgba(93,112,82,0.14)',
            }}
          >
            {/* Ambient inner glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[rgba(93,112,82,0.06)] via-transparent to-[rgba(193,140,93,0.04)] pointer-events-none" />

            {/* Left Side Product */}
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ ...floatTransition, duration: 9 }}
              className="relative w-[180px] h-[260px] rounded-3xl overflow-hidden shrink-0 hidden lg:block opacity-40 grayscale-[0.3] transition-all duration-700 group-hover/showcase:opacity-75 group-hover/showcase:grayscale-0"
              style={{ border: '1px solid rgba(222,216,207,0.50)', boxShadow: '0 12px 30px -8px rgba(93,112,82,0.12)' }}
            >
              <div className="w-full h-full bg-[#EAF0E6] flex items-center justify-center">
                 <ShoppingBag className="w-12 h-12 text-[#5D7052] opacity-50" />
              </div>
            </motion.div>

            {/* Center Hero Product */}
            <motion.div
              animate={{
                y: [0, -45, 0],
                rotate: [-1.5, 1.5, -1.5],
              }}
              transition={{ ...floatTransition }}
              className="relative w-[260px] sm:w-[360px] h-[380px] sm:h-[540px] rounded-[40px] overflow-hidden shrink-0 z-10"
              style={{
                border: '5px solid white',
                boxShadow: '0 60px 100px -20px rgba(93,112,82,0.22)',
                rotate: '-2deg',
              }}
            >
              <div className="w-full h-full bg-gradient-to-br from-[#EAF0E6] to-[#F7F4EF] flex items-center justify-center">
                 <div className="text-center">
                   <ShoppingBag className="w-20 h-20 text-[#5D7052] opacity-60 mx-auto mb-4" />
                   <p className="font-display font-bold text-[#5D7052]/60 text-lg">Super Mart Collection</p>
                 </div>
              </div>
            </motion.div>

            {/* Right Side Product */}
            <motion.div
              animate={{ y: [0, -25, 0] }}
              transition={{ ...floatTransition, duration: 10, delay: 1.5 }}
              className="relative w-[180px] h-[260px] rounded-3xl overflow-hidden shrink-0 hidden lg:block opacity-40 grayscale-[0.3] transition-all duration-700 group-hover/showcase:opacity-75 group-hover/showcase:grayscale-0"
              style={{ border: '1px solid rgba(222,216,207,0.50)', boxShadow: '0 12px 30px -8px rgba(193,140,93,0.12)' }}
            >
              <div className="w-full h-full bg-[#F7F4EF] flex items-center justify-center">
                 <ShoppingBag className="w-12 h-12 text-[#C18C5D] opacity-50" />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>

      {/* Decorative Wave */}
      <div className="absolute bottom-0 left-0 w-full z-10 translate-y-px">
        <WaveDivider />
      </div>
    </section>
  );
}

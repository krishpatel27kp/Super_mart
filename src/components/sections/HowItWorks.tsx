'use client';

import { motion, Variants } from 'framer-motion';
import { Search, ClipboardList, PhoneCall, ArrowRight } from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    title: 'Browse & Choose',
    desc: 'Explore our catalog of quality products. Filter by category, price, and rating.',
  },
  {
    icon: ClipboardList,
    title: 'Add to Cart & Pay',
    desc: 'Add items to your cart and checkout securely with UPI, cards, or net banking.',
  },
  {
    icon: PhoneCall,
    title: 'Fast Delivery',
    desc: 'Your order is processed and delivered to your doorstep. Track it anytime in your account.',
  },
];

// Organic border-radius patterns — no two cards look the same
const CARD_RADII = [
  '3rem 2rem 2rem 3rem',
  '2rem 3rem 2rem 2rem',
  '2rem 2rem 3rem 2rem',
];

export default function HowItWorks() {
  const containerVars: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.18, delayChildren: 0.1 } },
  };

  const itemVars: Variants = {
    hidden: { opacity: 0, y: 40, scale: 0.97 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <section
      id="how-it-works"
      className="py-24 sm:py-32 overflow-hidden relative"
      style={{ background: '#F7F4EF' }}
    >
      {/* Ambient blob */}
      <div
        className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(230,220,205,0.60) 0%, transparent 70%)',
          filter: 'blur(80px)',
          borderRadius: '60% 40% 70% 30% / 50% 60% 40% 70%',
        }}
      />

      <div className="max-w-[1100px] mx-auto px-6 relative z-10">

        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-100px' }}
          variants={itemVars}
          className="mb-20"
        >
          <div className="flex items-center gap-3 mb-5">
            <span className="w-8 h-[1px] bg-[#C18C5D]/40 rounded-full" />
            <span className="font-display text-[12px] font-bold text-[#C18C5D] uppercase tracking-[0.18em]">
              Simple & Easy
            </span>
          </div>
          <h2 className="font-display text-[36px] sm:text-[48px] font-bold text-[#2C2C24] leading-tight tracking-tight max-w-[580px]">
            How Super Mart works
          </h2>
        </motion.div>

        {/* Steps Grid */}
        <motion.div
          variants={containerVars}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10"
        >
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                variants={itemVars}
                className="group relative"
              >
                {/* Connector line (desktop) */}
                {index < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-[52px] left-[calc(100%-16px)] w-full h-[1px] rounded-full z-0"
                    style={{ background: 'linear-gradient(to right, rgba(93,112,82,0.20), transparent)' }}
                  />
                )}

                <div
                  className="relative z-10 p-8 sm:p-10 flex flex-col h-full transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_-10px_rgba(93,112,82,0.15)]"
                  style={{
                    background: '#FEFEFA',
                    border: '1px solid rgba(222,216,207,0.60)',
                    borderRadius: CARD_RADII[index],
                    boxShadow: '0 4px 20px -2px rgba(93,112,82,0.10)',
                  }}
                >
                  {/* Step Metadata */}
                  <div className="flex items-center justify-between mb-10">
                    <div
                      className="w-14 h-14 flex items-center justify-center text-[#5D7052] group-hover:bg-[#5D7052] group-hover:text-white transition-all duration-500"
                      style={{
                        background: 'rgba(93,112,82,0.10)',
                        borderRadius: '1rem 0.5rem 1rem 0.5rem',
                      }}
                    >
                      <Icon className="w-7 h-7" strokeWidth={1.5} />
                    </div>
                    <span
                      className="font-display text-[52px] font-bold leading-none"
                      style={{ color: 'rgba(222,216,207,0.80)' }}
                    >
                      0{index + 1}
                    </span>
                  </div>

                  <div className="flex-1 space-y-3">
                    <h3 className="font-display text-[22px] font-bold text-[#2C2C24] tracking-tight">
                      {step.title}
                    </h3>
                    <p className="font-body text-[15px] text-[#4A4A40] leading-relaxed opacity-85">
                      {step.desc}
                    </p>
                  </div>

                  {/* Decorative hover reveal */}
                  <div className="mt-8 pt-6 border-t border-[#DED8CF]/40">
                    <div className="flex items-center gap-2 text-[#5D7052] font-display text-[11px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-500">
                      Detailed Protocol <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

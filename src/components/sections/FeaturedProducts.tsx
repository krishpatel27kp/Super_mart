'use client';

import { motion, Variants } from 'framer-motion';
import Link from 'next/link';
import ProductCard from '@/components/product/ProductCard';
import { Product } from '@/types';
import { ArrowRight } from 'lucide-react';

interface FeaturedProductsProps {
  products: Product[];
}

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
  const containerVars: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
  };

  const itemVars: Variants = {
    hidden: { opacity: 0, y: 40, scale: 0.97 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <section
      className="py-24 sm:py-32 relative overflow-hidden"
      style={{ background: '#F0EBE5' }}
    >
      {/* Ambient blob — subtle sand tone */}
      <div
        className="absolute top-0 right-[-8%] w-[40%] h-[40%] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(193,140,93,0.10) 0%, transparent 70%)',
          filter: 'blur(100px)',
          borderRadius: '40% 60% 70% 30% / 40% 70% 30% 60%',
        }}
      />

      <div className="max-w-[1240px] mx-auto px-6 relative z-10">

        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-100px' }}
          variants={itemVars}
          className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20"
        >
          <div className="max-w-[640px]">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-8 h-[1px] rounded-full" style={{ background: 'rgba(193,140,93,0.40)' }} />
              <span className="font-display text-[11px] font-bold text-[#C18C5D] uppercase tracking-[0.18em]">
                Curation 2025
              </span>
            </div>
            <h2 className="font-display text-[40px] sm:text-[50px] font-bold text-[#2C2C24] leading-[1.1] tracking-tight mb-5">
              Signature Paper Water Bottles
            </h2>
            <p className="font-body text-[17px] sm:text-[19px] text-[#78786C] leading-relaxed">
              Fully customizable. Bulk orders only. Discover the premium standard for sustainable hydration at scale.
            </p>
          </div>

          <div className="hidden md:block">
            <Link href="/products">
              <button
                className="group flex items-center gap-2 font-display text-[13px] font-bold px-7 py-3.5 rounded-full transition-all duration-300 hover:scale-105 active:scale-95"
                style={{
                  background: 'rgba(93,112,82,0.10)',
                  color: '#5D7052',
                  border: '1px solid rgba(93,112,82,0.15)',
                }}
              >
                View Full Catalog
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
          </div>
        </motion.div>

        {/* Product Grid */}
        <motion.div
          variants={containerVars}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 mb-16"
        >
          {products.map((product) => (
            <motion.div key={product.id} variants={itemVars} className="h-full">
              <ProductCard product={product} viewMode="grid" />
            </motion.div>
          ))}
        </motion.div>

        {/* Mobile View All CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          className="flex justify-center md:hidden"
        >
          <Link href="/products" className="w-full">
            <button className="btn-primary w-full h-14 text-[15px] flex items-center justify-center gap-2">
              Explore Full Collection
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </motion.div>

      </div>
    </section>
  );
}

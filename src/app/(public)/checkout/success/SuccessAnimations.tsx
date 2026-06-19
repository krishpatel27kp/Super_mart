'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';

/**
 * Animated success checkmark icon for the order success page.
 * Also exports a CopyButton sub-component for the order ID.
 */
export default function SuccessAnimations() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Render static fallback for server-side pre-render
    return (
      <div className="flex justify-center">
        <div className="w-[88px] h-[88px] rounded-full bg-[#2E7D32] flex items-center justify-center shadow-lg shadow-green-900/20">
          <Check className="w-10 h-10 text-white" strokeWidth={3} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.15, 1] }}
        transition={{ duration: 0.5, type: 'spring', stiffness: 200, damping: 12 }}
        className="w-[88px] h-[88px] rounded-full bg-[#2E7D32] flex items-center justify-center shadow-lg shadow-green-900/20"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.2 }}
        >
          <Check className="w-10 h-10 text-white" strokeWidth={3} />
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Copy-to-clipboard button for the Order ID.
 */
export function CopyButton({ orderId }: { orderId: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const text = document.createElement('textarea');
      text.value = orderId;
      document.body.appendChild(text);
      text.select();
      document.execCommand('copy');
      document.body.removeChild(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[#F5F5F5] text-[#78786C] hover:text-[#2E7D32] transition-colors"
      aria-label="Copy order ID"
      title={copied ? 'Copied!' : 'Copy order ID'}
    >
      {copied ? (
        <Check className="w-4 h-4 text-[#2E7D32]" />
      ) : (
        <Copy className="w-4 h-4" />
      )}
    </button>
  );
}

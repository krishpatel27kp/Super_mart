'use client';

import { Truck, ShieldCheck, RefreshCcw } from 'lucide-react';

export default function WhySuperMart() {
  const features = [
    {
      icon: <Truck className="w-6 h-6 text-[#5D7052]" />,
      title: 'Fast Delivery',
      desc: 'Order today, get it in 3–5 business days across India.',
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-[#5D7052]" />,
      title: 'Secure Payments',
      desc: 'Pay with UPI, debit/credit cards, or net banking via Razorpay.',
    },
    {
      icon: <RefreshCcw className="w-6 h-6 text-[#5D7052]" />,
      title: 'Easy Returns',
      desc: 'Not happy? Return within 7 days, no questions asked.',
    },
  ];

  return (
    <section className="py-24" style={{ backgroundColor: '#E8F5E9' }}>
      <div className="max-w-[1200px] mx-auto px-6 text-center">
        <h2 className="font-display text-[36px] sm:text-[44px] font-bold text-[#2C2C24] mb-16">
          Why Super Mart?
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div key={i} className="bg-white rounded-3xl p-8 shadow-sm border border-[#5D7052]/10 hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-[#EAF0E6] flex items-center justify-center mx-auto mb-6">
                {feature.icon}
              </div>
              <h3 className="font-display text-[20px] font-bold text-[#2C2C24] mb-3">{feature.title}</h3>
              <p className="font-body text-[#78786C] text-[15px] leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

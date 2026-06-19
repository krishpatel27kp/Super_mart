import { Metadata } from 'next';
import { Phone, Mail } from 'lucide-react';
import { getSiteSettings } from '@/lib/firestore';
import { unstable_cache } from 'next/cache';
import ContactForm from './ContactForm';

const getCachedSettings = unstable_cache(
  async () => getSiteSettings(),
  ['site-settings'],
  { revalidate: 600 }
);

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Contact Us — Customer Care | Super Mart',
    description: 'Get help with your Super Mart orders, returns, or any questions. Call us or send a message — we reply within 24 hours.',
  };
}

export default async function ContactPage() {
  const settings = await getCachedSettings();

  return (
    <div className="min-h-screen bg-[#F5F5F5] pt-28 pb-16">
      
      {/* Page Hero */}
      <div className="bg-white py-12 px-6 border-b border-[#EEEEEE] text-center">
        <span className="font-mono text-[11px] font-bold text-muted uppercase tracking-[0.2em] block mb-2">
          SUPPORT
        </span>
        <h1 className="font-sans text-[36px] font-extrabold text-ink leading-tight mb-3">
          How can we help you?
        </h1>
        <p className="font-sans text-[16px] text-muted max-w-[560px] mx-auto leading-relaxed">
          Our customer care team is here to help you with orders, returns, and any questions.
        </p>
      </div>

      {/* Two-Column Layout */}
      <div className="max-w-[1000px] mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        {/* LEFT COLUMN */}
        <div className="space-y-4">
          
          {/* Customer Care Card */}
          <div className="bg-white border border-[#EEEEEE] rounded-lg p-6 flex gap-4">
            <div className="w-12 h-12 rounded-full bg-[#E8F5E9] flex items-center justify-center shrink-0">
              <Phone className="w-6 h-6 text-[#2E7D32]" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-sans text-[16px] font-bold text-ink">Customer Care</h3>
              <p className="font-sans text-[18px] font-extrabold text-[#2E7D32] mt-1">
                {settings.customerCarePhone || 'Not set'}
              </p>
              <p className="font-sans text-[12px] text-muted mt-0.5">Mon–Sat, 9 AM – 6 PM</p>
              {settings.customerCarePhone && (
                <a
                  href={`tel:${settings.customerCarePhone}`}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-md border border-[#2E7D32] text-[#2E7D32] font-semibold text-[13px] hover:bg-[#E8F5E9] transition-colors mt-2.5"
                >
                  Call Now
                </a>
              )}
            </div>
          </div>

          {/* Email Card */}
          <div className="bg-white border border-[#EEEEEE] rounded-lg p-6 flex gap-4">
            <div className="w-12 h-12 rounded-full bg-[#E3F2FD] flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6 text-[#1565C0]" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-sans text-[16px] font-bold text-ink">Email Support</h3>
              <p className="font-sans text-[15px] text-[#1565C0] font-semibold mt-1 truncate">
                {settings.contactEmail}
              </p>
              <p className="font-sans text-[12px] text-muted mt-0.5">We reply within 24 hours</p>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex items-center justify-center h-9 px-4 rounded-md border border-[#1565C0] text-[#1565C0] font-semibold text-[13px] hover:bg-[#E3F2FD] transition-colors mt-2.5"
              >
                Email Us
              </a>
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-white border border-[#EEEEEE] rounded-lg p-5">
            <h3 className="font-sans text-[16px] font-bold text-ink mb-2">Quick Help</h3>
            <div className="divide-y divide-[#F5F5F5] font-sans text-[14px]">
              <div className="py-2.5 flex justify-between items-center">
                <a href="/account/orders" className="text-ink hover:text-[#2E7D32] hover:underline transition-colors">
                  📦 Track my order
                </a>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <a href="/about" className="text-ink hover:text-[#2E7D32] hover:underline transition-colors">
                  ↩ Return & refund policy
                </a>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <span className="text-[#888880]">🛒 Payment issues</span>
                <span className="text-muted text-[12px]">Contact us by phone or email</span>
              </div>
              <div className="py-2.5 flex justify-between items-center">
                <a href="/auth/login" className="text-ink hover:text-[#2E7D32] hover:underline transition-colors">
                  👤 Account problems
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="bg-white border border-[#EEEEEE] rounded-lg p-6">
          <h2 className="font-sans text-[18px] font-bold text-ink">Send us a message</h2>
          <p className="font-sans text-[13px] text-muted mt-1">We&apos;ll get back to you within 24 hours</p>
          <ContactForm />
        </div>

      </div>

    </div>
  );
}

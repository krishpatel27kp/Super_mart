import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Leaf, Phone, Mail, ChevronRight, MapPin, CheckCircle2 } from 'lucide-react';
import { getSiteSettings } from '@/lib/firestore';
import { unstable_cache } from 'next/cache';

const getCachedSettings = unstable_cache(
  async () => getSiteSettings(),
  ['site-settings'],
  { revalidate: 600 }
);

export const metadata: Metadata = {
  title: 'About Us | Super Mart',
  description: 'Learn about Super Mart, your one-stop online store for quality products at great prices.',
};

export default async function AboutPage() {
  const settings = await getCachedSettings();

  const contactData = [
    {
      icon: <Phone className="w-7 h-7" />,
      label: 'Phone',
      value: settings.phone || 'Coming Soon',
      action: 'Call us',
      href: settings.phone ? `tel:${settings.phone}` : '#',
    }
  ];

  if (settings.contactEmail) {
    contactData.push({
      icon: <Mail className="w-7 h-7" />,
      label: 'Email',
      value: settings.contactEmail,
      action: 'Email us',
      href: `mailto:${settings.contactEmail}`,
    });
  }

  if (settings.location) {
    contactData.push({
      icon: <MapPin className="w-7 h-7" />,
      label: 'Location',
      value: settings.location,
      action: 'Get Directions',
      href: `https://maps.google.com/?q=${encodeURIComponent(settings.location)}`,
    });
  }

  return (
    <div className="flex flex-col min-h-screen">
      
      {/* SECTION 1 — About Hero */}
      <section className="bg-surface-2 pt-32 pb-20 px-6 text-center">
        <div className="max-w-[1200px] mx-auto">
          <span className="block font-mono text-[11px] text-brand uppercase tracking-[0.15em] mb-4">About Us</span>
          <h1 className="font-serif text-[36px] md:text-[40px] text-ink mb-6 leading-tight">About Super Mart</h1>
          <p className="font-sans text-[16px] md:text-[18px] text-body max-w-[640px] mx-auto leading-relaxed">
            Your trusted online store for quality products.
          </p>
        </div>
      </section>

      {/* SECTION 2 — Our Story */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          {/* Left: Image */}
          <div className="relative h-[480px] rounded-3xl overflow-hidden shadow-md group border border-muted/10 bg-[#F7F4EF]">
            <Image 
               src="/images/hero-bottle.png" 
               alt="Super Mart Products" 
               fill 
               className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-80"
               priority
               sizes="(max-width: 768px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
          </div>

          {/* Right: Content */}
          <div className="flex flex-col">
            <h2 className="font-serif text-[32px] text-ink mb-8">We believe shopping should be simple</h2>
            <p className="font-sans text-[15px] text-body leading-relaxed mb-8">
              Super Mart was created to make quality products accessible to everyone. We carefully select each product in our catalog to ensure you always get the best value for your money. From daily essentials to specialty items — we've got you covered.
            </p>
            
            <ul className="space-y-5 mb-10">
              {[
                "Wide selection of quality products",
                "Competitive prices on everything",
                "Fast, reliable delivery across India",
                "Dedicated customer support team"
              ].map((point, index) => (
                <li key={index} className="flex items-start gap-4">
                  <div className="mt-1 w-6 h-6 rounded-full bg-brand-pale flex items-center justify-center shrink-0 border border-brand/10">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand" />
                  </div>
                  <span className="font-sans text-[15px] text-body leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>

            <Link 
              href="/products" 
              className="inline-flex items-center justify-center bg-brand text-white h-14 px-10 rounded-full font-sans font-bold hover:bg-brand-dark transition-all shadow-lg active:scale-95 group w-max"
            >
              Start Shopping
              <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 3 — Contact */}
      <section className="bg-brand-dark py-24 px-6 text-center">
        <div className="max-w-[1200px] mx-auto">
          <h2 className="font-serif text-[32px] md:text-[36px] text-white mb-4">Contact Us</h2>
          <p className="font-sans text-[15px] text-brand-muted mb-16 max-w-[560px] mx-auto">
            Our team is available Mon–Sat, 9 AM – 6 PM
          </p>

          <div className={`grid grid-cols-1 ${contactData.length === 2 ? 'md:grid-cols-2 max-w-[800px]' : 'md:grid-cols-3'} gap-6 mb-16 mx-auto`}>
            {contactData.map((item, index) => (
              <div 
                key={index}
                className="bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col items-center group hover:bg-white/10 transition-colors"
              >
                <div className="text-brand-light mb-6 group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <span className="font-mono text-[11px] text-brand-muted uppercase tracking-widest mb-2">{item.label}</span>
                <span className="font-sans text-[15px] text-white font-medium mb-6">{item.value}</span>
                
                <Link 
                    href={item.href}
                    className="font-sans text-[14px] text-brand-pale hover:text-white transition-colors flex items-center gap-1.5 font-bold"
                  >
                    {item.action}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
              </div>
            ))}
          </div>

          <p className="font-sans text-[12px] text-brand-muted/70 italic">
            We typically reply within 2 hours during business hours.
          </p>
        </div>
      </section>

    </div>
  );
}

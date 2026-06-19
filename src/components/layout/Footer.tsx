import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

interface FooterProps {
  settings: {
    customerCarePhone: string;
    contactEmail: string;
  };
}

export default function Footer({ settings }: FooterProps) {
  return (
    <footer
      className="pt-24 pb-12 overflow-hidden relative"
      style={{ background: '#2C2C24', color: '#F3F4F1' }}
    >
      <div className="max-w-[1240px] mx-auto px-6 relative z-10">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 lg:gap-10 mb-16">
          
          {/* Col 1: Brand */}
          <div className="lg:col-span-1 pr-8 md:border-r border-white/10">
            <Link href="/" className="flex items-center gap-3 mb-6 group">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5D7052] bg-[#EAF0E6] group-hover:scale-110 transition-transform duration-500"
              >
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="font-display text-[22px] font-bold tracking-tight">
                Super Mart
              </span>
            </Link>
            <p className="font-body text-[15px] leading-relaxed mb-4 text-[#C2CEBC]">
              Quality products, delivered to your door.
            </p>
            <p className="font-body text-[14px] leading-relaxed text-[#C2CEBC]/80">
              Super Mart is your trusted online store for quality products at great prices.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="font-display font-bold text-[12px] mb-6 uppercase tracking-[0.2em] text-white/50">
              Shop
            </h3>
            <ul className="space-y-4">
              {[
                { name: 'All Products', href: '/products' },
                { name: 'Categories', href: '/products?category=all' },
                { name: 'New Arrivals', href: '/products?sort=new' },
                { name: 'Best Sellers', href: '/products?sort=popular' },
              ].map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="font-body text-[14px] font-semibold transition-all duration-300 flex items-center gap-1.5 group/item text-[#C2CEBC] hover:text-white"
                  >
                    <span className="h-[1px] transition-all duration-300 rounded-full w-0 group-hover/item:w-2 bg-[#5D7052]" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Customer Care */}
          <div>
            <h3 className="font-display font-bold text-[12px] mb-6 uppercase tracking-[0.2em] text-white/50">
              Customer Care
            </h3>
            <ul className="space-y-5">
              <li className="space-y-1">
                <span className="block font-display text-[10px] font-bold uppercase tracking-widest text-[#7A9170]">
                  Phone
                </span>
                <a
                  href={`tel:${settings.customerCarePhone}`}
                  className="font-body text-[14px] font-semibold transition-colors text-[#C2CEBC] hover:text-white"
                >
                  {settings.customerCarePhone || 'Coming Soon'}
                </a>
              </li>
              <li className="space-y-1">
                <span className="block font-display text-[10px] font-bold uppercase tracking-widest text-[#7A9170]">
                  Email
                </span>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="font-body text-[14px] font-semibold transition-colors text-[#C2CEBC] hover:text-white"
                >
                  {settings.contactEmail}
                </a>
              </li>
              <li className="space-y-1 pt-2">
                <p className="font-body text-[14px] text-[#C2CEBC]/80 leading-relaxed">
                  Mon–Sat, 9 AM – 6 PM<br/>
                  For order queries, call or email us.
                </p>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-5 border-t border-white/10">
          <p className="font-body text-[12px] font-semibold text-white/40">
            &copy; 2025 Super Mart. All rights reserved.
          </p>
          <div className="font-body text-[12px] font-semibold text-white/40 flex items-center gap-4">
            <span>Secure payments by Razorpay 🔒</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <Link href="/admin/login" className="hover:text-white transition-colors">
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

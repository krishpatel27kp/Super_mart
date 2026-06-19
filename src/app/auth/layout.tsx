import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col relative">
      <div className="p-6">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-[14px] font-sans font-medium text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Super Mart
        </Link>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {children}
      </div>
    </div>
  );
}

'use client';

interface AdminHeaderProps {
  title: string;
}

export default function AdminHeader({ title }: AdminHeaderProps) {
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="h-16 bg-white border-b border-muted/30 flex items-center justify-between px-6 shrink-0 sticky top-0 z-[40]">
      {/* Left — page title (offset on mobile for hamburger button) */}
      <h1 className="font-display text-[20px] font-extrabold text-ink pl-12 lg:pl-0 tracking-tight">{title}</h1>
 
      {/* Right — status */}
      <div className="flex items-center gap-6">
        <span className="font-body text-[13px] font-medium text-muted hidden sm:block">{today}</span>
        <div className="flex items-center gap-2 px-3 py-1 bg-brand-pale rounded-full border border-brand/10">
          <span className="w-2 h-2 rounded-full bg-[#25D366] shadow-[0_0_6px_rgba(37,211,102,.5)] animate-pulse" />
          <span className="font-body text-[12px] font-bold text-brand uppercase tracking-wider">Admin</span>
        </div>
      </div>
    </header>
  );
}

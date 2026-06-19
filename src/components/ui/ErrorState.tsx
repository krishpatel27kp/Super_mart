import { MessageCircle } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  showWhatsApp?: boolean;
  whatsappNumber?: string;
}

export function ErrorState({ message, showWhatsApp, whatsappNumber }: ErrorStateProps) {
  const waNumber = whatsappNumber?.replace(/\D/g, '');

  return (
    <div className="flex flex-col items-center text-center py-16 px-6 max-w-[420px] mx-auto">
      {/* Warning icon */}
      <div className="w-16 h-16 mb-6 flex items-center justify-center bg-surface-2 rounded-full">
        <svg
          width="40" height="40" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round"
          className="text-body"
        >
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      </div>

      {/* Message */}
      <p className="font-sans text-[16px] text-ink mb-2">
        {message}
      </p>
      <p className="font-sans text-muted mb-6 leading-relaxed">
        Please try refreshing the page. If the problem persists, our team is here to help.
      </p>

      {/* Refresh button */}
      <button
        onClick={() => window.location.reload()}
        className="font-sans text-[14px] text-brand border-2 border-brand/30 hover:bg-brand hover:text-white px-6 py-2.5 rounded-full transition-colors mb-4"
      >
        Refresh page
      </button>

      {/* Optional WhatsApp CTA */}
      {showWhatsApp && waNumber && (
        <a
          href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Hi, I need some help with the Eco Water Bottle website.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-sans text-[13px] text-[#25D366] hover:underline transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Chat with us on WhatsApp
        </a>
      )}
    </div>
  );
}

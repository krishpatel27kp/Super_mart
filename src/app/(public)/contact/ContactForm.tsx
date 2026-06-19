'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

const contactFormSchema = z.object({
  name: z.string().min(1, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  orderId: z.string().optional().or(z.literal('')),
  subject: z.enum(['Order & Tracking', 'Returns & Refunds', 'Payment Issue', 'Product Query', 'Other']),
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(500, 'Message cannot exceed 500 characters'),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export default function ContactForm() {
  const showToast = useToastStore((s) => s.showToast);
  const [success, setSuccess] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      orderId: '',
      subject: 'Order & Tracking',
      message: '',
    },
  });

  const messageValue = watch('message', '');

  const onSubmit = async (values: ContactFormValues) => {
    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to send message');
      }

      setSubmittedEmail(values.email);
      setSuccess(true);
      reset();
    } catch (err: any) {
      console.error('[ContactForm] Submit failed:', err);
      showToast('Failed to send. Please call us directly.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center relative z-10 font-sans">
        <div className="w-16 h-16 bg-[#E8F5E9] rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-[#2E7D32]" />
        </div>
        <h3 className="font-sans text-[18px] font-bold text-ink mb-2">Message sent!</h3>
        <p className="font-sans text-[14px] text-muted">
          We&apos;ll reply to <span className="font-semibold text-ink">{submittedEmail}</span> within 24 hours.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-8 text-[#2E7D32] hover:text-[#1B5E20] font-semibold text-[14px] hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  const inputClasses =
    'w-full bg-white border border-[#DED8CF] rounded-lg px-4 py-2.5 font-sans text-[14px] text-[#2C2C24] focus:outline-none focus:border-[#2E7D32] focus:ring-1 focus:ring-[#2E7D32] transition-colors placeholder:text-[#A0A096]';
  const labelClasses =
    'block font-sans text-[13px] font-bold text-[#4A4A40] mb-1.5';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-5 relative z-10 font-sans">
      
      {/* Full Name */}
      <div>
        <label htmlFor="contact-name" className={labelClasses}>Full Name *</label>
        <input
          id="contact-name"
          type="text"
          placeholder="John Doe"
          {...register('name')}
          className={inputClasses}
        />
        {errors.name && <p className="text-[12px] text-[#C62828] mt-1">{errors.name.message}</p>}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="contact-email" className={labelClasses}>Email *</label>
        <input
          id="contact-email"
          type="email"
          placeholder="john@example.com"
          {...register('email')}
          className={inputClasses}
        />
        {errors.email && <p className="text-[12px] text-[#C62828] mt-1">{errors.email.message}</p>}
      </div>

      {/* Order ID */}
      <div>
        <label htmlFor="contact-orderId" className={labelClasses}>
          Order ID <span className="font-normal text-[#A0A096]">(optional)</span>
        </label>
        <input
          id="contact-orderId"
          type="text"
          placeholder="e.g. SM-1234567890"
          {...register('orderId')}
          className={inputClasses}
        />
        <span className="block text-[11px] text-[#A0A096] mt-1">For order-related queries</span>
        {errors.orderId && <p className="text-[12px] text-[#C62828] mt-1">{errors.orderId.message}</p>}
      </div>

      {/* Subject */}
      <div>
        <label htmlFor="contact-subject" className={labelClasses}>Subject *</label>
        <select
          id="contact-subject"
          {...register('subject')}
          className={inputClasses}
        >
          <option value="Order & Tracking">Order & Tracking</option>
          <option value="Returns & Refunds">Returns & Refunds</option>
          <option value="Payment Issue">Payment Issue</option>
          <option value="Product Query">Product Query</option>
          <option value="Other">Other</option>
        </select>
        {errors.subject && <p className="text-[12px] text-[#C62828] mt-1">{errors.subject.message}</p>}
      </div>

      {/* Message */}
      <div>
        <label htmlFor="contact-message" className={labelClasses}>Message *</label>
        <textarea
          id="contact-message"
          rows={4}
          maxLength={500}
          placeholder="How can we help you?"
          {...register('message')}
          className={`${inputClasses} resize-none`}
        />
        <div className="flex justify-between items-center mt-1">
          {errors.message ? (
            <p className="text-[12px] text-[#C62828]">{errors.message.message}</p>
          ) : (
            <div />
          )}
          <span className="text-[11px] text-[#A0A096]">
            {messageValue.length}/500
          </span>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full h-12 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-lg font-sans font-bold text-[14px] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending...
          </>
        ) : (
          'Send Message'
        )}
      </button>

    </form>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Phone, Mail, MapPin, Bell, ShoppingBag, ShieldCheck, LogOut } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useToastStore } from '@/store/toastStore';

interface SettingsClientProps {
  settings: any;
  adminAccountEmail: string;
}

export default function SettingsClient({ settings, adminAccountEmail }: SettingsClientProps) {
  const router = useRouter();
  const showToast = useToastStore(s => s.showToast);

  // ── Store Information ──
  const [storeName, setStoreName] = useState(settings.storeName || 'Super Mart');
  const [storeTagline, setStoreTagline] = useState(settings.storeTagline || 'Shop Smarter, Live Better');
  const [customerCarePhone, setCustomerCarePhone] = useState(settings.customerCarePhone || '1800-SUPER-MART');
  const [contactEmail, setContactEmail] = useState(settings.contactEmail || 'hello@supermart.com');
  const [savingStoreInfo, setSavingStoreInfo] = useState(false);

  // ── Order Settings ──
  const [freeDeliveryAbove, setFreeDeliveryAbove] = useState(settings.freeDeliveryAbove?.toString() || '499');
  const [deliveryCharge, setDeliveryCharge] = useState(settings.deliveryCharge?.toString() || '49');
  const [savingOrderSettings, setSavingOrderSettings] = useState(false);

  // ── Return Policy ──
  const [returnPolicyDays, setReturnPolicyDays] = useState(settings.returnPolicyDays?.toString() || '7');
  const [returnPolicyNote, setReturnPolicyNote] = useState(settings.returnPolicyNote || '');
  const [savingReturnPolicy, setSavingReturnPolicy] = useState(false);

  // ── Notifications ──
  const [adminEmail, setAdminEmail] = useState(settings.adminEmail || '');
  const [savingEmail, setSavingEmail] = useState(false);

  // ── Logout ──
  const [loggingOut, setLoggingOut] = useState(false);

  const patchSettings = async (fields: Record<string, any>, loadingSetter: (b: boolean) => void, successMsg: string) => {
    loadingSetter(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Update failed');
      }
      showToast(successMsg, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to save. Please try again.', 'error');
    } finally {
      loadingSetter(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
      await signOut(auth);
      router.push('/admin/login');
      router.refresh();
    } catch {
      router.push('/admin/login');
    }
  };

  const inputCls = 'w-full h-12 px-4 border border-muted/20 rounded-xl font-body text-[15px] font-semibold text-ink bg-white focus:border-brand focus:ring-4 focus:ring-brand-pale/50 outline-none transition-all';
  const btnSolid = 'w-full h-12 bg-brand text-white font-display text-[14px] font-extrabold rounded-xl flex items-center justify-center gap-2 hover:bg-brand-dark transition-all shadow-lg shadow-brand/20 active:scale-[0.98] disabled:opacity-50';
  const btnOutline = 'w-full h-12 border border-brand/30 text-brand font-display text-[14px] font-extrabold rounded-xl flex items-center justify-center gap-2 hover:bg-brand-pale transition-all active:scale-[0.98] disabled:opacity-50';

  return (
    <div className="max-w-[720px] mx-auto space-y-10 pb-20">

      {/* SECTION 1: Store Information */}
      <section className="bg-white border border-muted/10 rounded-3xl p-8 space-y-8 shadow-sm">
        <div className="space-y-1">
          <h3 className="font-display text-[22px] font-extrabold text-ink tracking-tight flex items-center gap-3">
            <span className="p-2 bg-brand-pale rounded-xl text-brand"><ShoppingBag className="w-5 h-5" /></span>
            Store Information
          </h3>
          <p className="font-body text-[14px] text-muted font-medium">Basic information regarding your online storefront branding.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FieldGroup label="Store Name">
            <input type="text" value={storeName} onChange={e => setStoreName(e.target.value)} placeholder="Super Mart" className={inputCls} />
          </FieldGroup>

          <FieldGroup label="Store Tagline">
            <input type="text" value={storeTagline} onChange={e => setStoreTagline(e.target.value)} placeholder="Shop Smarter, Live Better" className={inputCls} />
          </FieldGroup>

          <FieldGroup label="Customer Care Phone" icon={<Phone className="w-3.5 h-3.5" />} helper="Shown in Contact page, Footer, and emails.">
            <input type="tel" value={customerCarePhone} onChange={e => setCustomerCarePhone(e.target.value)} placeholder="1800-SUPER-MART" className={inputCls} />
          </FieldGroup>

          <FieldGroup label="Contact Email" icon={<Mail className="w-3.5 h-3.5" />} helper="Public support email address.">
            <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="hello@supermart.com" className={inputCls} />
          </FieldGroup>
        </div>

        <div className="pt-4 border-t border-muted/5">
          <button
            onClick={() => patchSettings(
              { storeName, storeTagline, customerCarePhone, contactEmail },
              setSavingStoreInfo,
              'Store Information updated successfully.'
            )}
            disabled={savingStoreInfo}
            className={btnSolid}
          >
            {savingStoreInfo ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Store Details'}
          </button>
        </div>
      </section>

      {/* SECTION 2: Order Settings */}
      <section className="bg-white border border-muted/10 rounded-3xl p-8 space-y-8 shadow-sm">
        <div className="space-y-1">
          <h3 className="font-display text-[22px] font-extrabold text-ink tracking-tight flex items-center gap-3">
            <span className="p-2 bg-brand-pale rounded-xl text-brand"><ShoppingBag className="w-5 h-5" /></span>
            Order & Shipping Settings
          </h3>
          <p className="font-body text-[14px] text-muted font-medium">Configure delivery cost thresholds and standard rates.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FieldGroup label="Free Delivery Above (₹)" helper="Orders above this amount qualify for free delivery.">
            <div className="relative">
              <input type="number" value={freeDeliveryAbove} onChange={e => setFreeDeliveryAbove(e.target.value)} min="0" className={inputCls} />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-display text-[12px] font-extrabold text-muted bg-surface px-2 py-0.5 rounded-lg border border-muted/5">INR</span>
            </div>
          </FieldGroup>

          <FieldGroup label="Standard Delivery Charge (₹)" helper="Cost applied if order total falls below threshold.">
            <div className="relative">
              <input type="number" value={deliveryCharge} onChange={e => setDeliveryCharge(e.target.value)} min="0" className={inputCls} />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-display text-[12px] font-extrabold text-muted bg-surface px-2 py-0.5 rounded-lg border border-muted/5">INR</span>
            </div>
          </FieldGroup>
        </div>

        <div className="pt-4 border-t border-muted/5">
          <button
            onClick={() => patchSettings(
              { freeDeliveryAbove: parseFloat(freeDeliveryAbove), deliveryCharge: parseFloat(deliveryCharge) },
              setSavingOrderSettings,
              'Order settings updated successfully.'
            )}
            disabled={savingOrderSettings || !freeDeliveryAbove || !deliveryCharge}
            className={btnSolid}
          >
            {savingOrderSettings ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Order Settings'}
          </button>
        </div>
      </section>

      {/* SECTION 3: Return Policy */}
      <section className="bg-white border border-muted/10 rounded-3xl p-8 space-y-8 shadow-sm">
        <div className="space-y-1">
          <h3 className="font-display text-[22px] font-extrabold text-ink tracking-tight flex items-center gap-3">
            <span className="p-2 bg-brand-pale rounded-xl text-brand"><ShieldCheck className="w-5 h-5" /></span>
            Return Policy
          </h3>
          <p className="font-body text-[14px] text-muted font-medium">Define customer return windows and specific product return rules.</p>
        </div>

        <div className="space-y-6">
          <FieldGroup label="Default Return Window (Days)" helper="Number of days the customer has to request a return.">
            <div className="relative">
              <input type="number" value={returnPolicyDays} onChange={e => setReturnPolicyDays(e.target.value)} min="0" className={inputCls} />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-display text-[12px] font-extrabold text-muted bg-surface px-2 py-0.5 rounded-lg border border-muted/5">DAYS</span>
            </div>
          </FieldGroup>

          <FieldGroup label="Return Policy Note" helper="Additional details shown on product pages and FAQ.">
            <textarea
              value={returnPolicyNote}
              onChange={e => setReturnPolicyNote(e.target.value)}
              rows={4}
              placeholder="e.g. Items must be in original packaging. Electronics non-returnable."
              className={inputCls + ' h-auto py-3.5 resize-none'}
            />
          </FieldGroup>
        </div>

        <div className="pt-4 border-t border-muted/5">
          <button
            onClick={() => patchSettings(
              { returnPolicyDays: parseInt(returnPolicyDays), returnPolicyNote },
              setSavingReturnPolicy,
              'Return Policy updated successfully.'
            )}
            disabled={savingReturnPolicy || !returnPolicyDays}
            className={btnSolid}
          >
            {savingReturnPolicy ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Return Policy'}
          </button>
        </div>
      </section>

      {/* SECTION 4: Order Notifications */}
      <section className="bg-white border border-muted/10 rounded-3xl p-8 space-y-6 shadow-sm">
        <div className="space-y-1">
          <h3 className="font-display text-[22px] font-extrabold text-ink tracking-tight flex items-center gap-3">
             <span className="p-2 bg-brand-pale rounded-xl text-brand"><Bell className="w-5 h-5" /></span>
             Order Notifications
          </h3>
          <p className="font-body text-[14px] text-muted font-medium">New order notification emails are sent to this internal address.</p>
        </div>

        <FieldGroup
          label="Internal Alert Email"
          icon={<Mail className="w-3.5 h-3.5" />}
          helper="Recommended: A dedicated admin or sales email."
        >
          <input type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} placeholder="admin@ecowaterbottle.in" className={inputCls} />
        </FieldGroup>

        <button
          onClick={() => patchSettings({ adminEmail }, setSavingEmail, 'Notification email updated.')}
          disabled={savingEmail}
          className={btnSolid}
        >
          {savingEmail ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Alert Address'}
        </button>
      </section>

      {/* ══════════════════════════════════════════════════════════════
         SECTION 4: Admin Account
      ══════════════════════════════════════════════════════════════ */}
      <section className="bg-white border border-muted/10 rounded-3xl p-8 space-y-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-pale/20 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2" />
        
        <h3 className="font-display text-[22px] font-extrabold text-ink tracking-tight flex items-center gap-3">
          <span className="p-2 bg-brand-pale rounded-xl text-brand"><ShieldCheck className="w-5 h-5" /></span>
          System Access
        </h3>

        <div className="p-6 rounded-2xl bg-surface/50 border border-muted/5 space-y-4">
          <div className="space-y-1">
            <span className="block font-display text-[10px] font-extrabold text-muted uppercase tracking-widest">Signed In As</span>
            <span className="block font-mono text-[14px] font-bold text-ink bg-white px-3 py-1.5 rounded-lg border border-muted/10 shadow-sm overflow-x-auto whitespace-nowrap">{adminAccountEmail}</span>
          </div>
          
          <p className="font-body text-[13px] text-muted leading-relaxed font-medium">
             Security management (passwords, 2FA) is handled via the{' '}
             <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="text-brand font-bold hover:underline">Firebase Console</a>.
          </p>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full h-12 border border-red-100 text-red-600 font-display text-[14px] font-extrabold rounded-xl flex items-center justify-center gap-2 hover:bg-red-50 transition-all active:scale-95 disabled:opacity-50"
        >
          {loggingOut ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogOut className="w-4 h-4" />}
          {loggingOut ? 'Terminating Session…' : 'Finalize & Logout'}
        </button>
      </section>
    </div>
  );
}

// ── Reusable field group ────────────────────────────────────────────────────
function FieldGroup({ label, icon, helper, children }: {
  label: string;
  icon?: React.ReactNode;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 font-display text-[12px] font-extrabold text-muted uppercase tracking-[0.1em]">
        {icon && <span className="opacity-60">{icon}</span>}
        {label}
      </label>
      {children}
      {helper && (
        <p className="font-body text-[12px] text-muted font-medium leading-relaxed italic">{helper}</p>
      )}
    </div>
  );
}

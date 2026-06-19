'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Leaf, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const MAX_ATTEMPTS  = 3;
const LOCKOUT_SECS  = 30;

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPw, setShowPw]       = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState('');
  const [attempts, setAttempts]   = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  const [hasMounted, setHasMounted] = useState(false);
  const isLocked = lockedUntil !== null && Date.now() < lockedUntil;
  const secondsLeft = isLocked ? Math.ceil((lockedUntil! - Date.now()) / 1000) : 0;

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked || isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      // 1. Sign in with Firebase Client SDK
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      
      // 2. Get ID token
      const idToken = await user.getIdToken();
      
      // 3. Exchange for session cookie
      const res = await fetch('/api/admin/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Session alignment failed (HTTP ${res.status})`);
      }

      // 4. Success — dashboard
      router.push('/admin/dashboard');
      router.refresh();

    } catch (err: any) {
      console.error('[Login] Error:', err?.message || err);
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      if (newAttempts >= MAX_ATTEMPTS) {
        setLockedUntil(Date.now() + LOCKOUT_SECS * 1000);
        setError(`Access restricted. Please wait ${LOCKOUT_SECS} seconds.`);
        setTimeout(() => {
          setLockedUntil(null);
          setAttempts(0);
          setError('');
        }, LOCKOUT_SECS * 1000);
      } else {
        const msg = err?.message || 'Identity verification failed';
        if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password') || msg.includes('auth/user-not-found')) {
          setError('The credentials provided do not match our records.');
        } else {
          setError(msg);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFEFE] flex items-center justify-center px-4 relative overflow-hidden">
      
      {/* ── Background Aesthetics ── */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-brand-pale rounded-full blur-[160px] opacity-40 animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-brand-pale rounded-full blur-[160px] opacity-40" />
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-[length:40px_40px] opacity-[0.03] grayscale invert" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[460px] relative z-10"
      >
        <div className="bg-white rounded-[32px] shadow-[0_32px_80px_-20px_rgba(30,54,34,0.12)] border border-[#EDF1EE] overflow-hidden p-8 sm:p-12 space-y-10">
          
          {/* Header */}
          <div className="text-center space-y-4">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 25 }}
              className="inline-flex items-center justify-center w-20 h-20 bg-brand-pale rounded-[24px] shadow-sm mb-4 relative group"
            >
              <Leaf className="w-10 h-10 text-brand relative z-10" />
              <div className="absolute inset-0 bg-brand rounded-[24px] opacity-0 scale-90 group-hover:opacity-10 group-hover:scale-100 transition-all duration-500" />
            </motion.div>
            
            <div className="space-y-1.5">
              <h1 className="font-display text-[32px] font-extrabold text-ink leading-none tracking-tight">Eco Admin</h1>
              <p className="font-body text-[14px] text-muted font-bold tracking-[0.1em] uppercase">Control Headquarters</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-7">
            
            <div className="space-y-6">
              {/* Email */}
              <div className="space-y-2">
                <label className="block font-display text-[12px] font-extrabold text-muted uppercase tracking-[0.1em] px-1">Identity (Email)</label>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-brand transition-colors">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    disabled={isLocked || isLoading}
                    placeholder="admin@ecowaterbottle.in"
                    className="w-full h-14 pl-12 pr-4 bg-[#F7F4EF] rounded-2xl font-body text-[15px] font-semibold text-ink border border-[#DED8CF]/40 focus:border-brand focus:ring-4 focus:ring-brand-pale/50 outline-none transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="block font-display text-[12px] font-extrabold text-muted uppercase tracking-[0.1em] px-1">Security Key (Password)</label>
                <div className="relative group">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    disabled={isLocked || isLoading}
                    placeholder="••••••••••••"
                    className="w-full h-14 px-5 pr-12 bg-[#F7F4EF] rounded-2xl font-body text-[15px] font-semibold text-ink border border-[#DED8CF]/40 focus:border-brand focus:ring-4 focus:ring-brand-pale/50 outline-none transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-brand transition-colors p-1"
                    tabIndex={-1}
                  >
                    {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-3 bg-red-50 border border-red-100 text-red-600 rounded-2xl px-5 py-4"
                >
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="font-body text-[13px] font-bold leading-relaxed">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Button */}
            <button
              type="submit"
              disabled={isLocked || isLoading || !email || !password}
              className="w-full h-14 bg-[#3E5038] text-white font-display text-[15px] font-extrabold rounded-2xl flex items-center justify-center gap-3 hover:bg-[#2C3C26] transition-all shadow-xl shadow-[#3E5038]/25 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
            >
              {isLoading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Verifying Credentials…</>
              ) : isLocked ? (
                `Access Locked (${secondsLeft}s)`
              ) : (
                <>
                  Authenticate Admin
                  <Leaf className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center space-y-4">
          <p className="font-body text-[12px] text-muted leading-relaxed font-bold uppercase tracking-widest opacity-60">
            Secure Ecosystem Monitoring & Management
          </p>
          <div className="flex justify-center items-center gap-4 text-brand-light font-display text-[11px] font-extrabold uppercase tracking-wide opacity-80">
            <span>Server: Status Operational</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ShoppingBag, Eye, EyeOff, Loader2, CheckCircle2, ArrowRight } from 'lucide-react';
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, db } from '@/lib/firebase';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain a special character'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type SignupForm = z.infer<typeof signupSchema>;

// ── Success Screen ────────────────────────────────────────────────────────────
function SuccessScreen({ name, email, onShop }: { name: string; email: string; onShop: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-[440px] bg-white rounded-2xl p-10 shadow-[0_2px_16px_rgba(0,0,0,0.08)] flex flex-col items-center text-center"
    >
      <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mb-6">
        <CheckCircle2 className="w-9 h-9 text-[#2E7D32]" />
      </div>
      <h1 className="font-sans text-[22px] font-extrabold text-[#1A1A1A] mb-2">
        You're in, {name.split(' ')[0]}! 🎉
      </h1>
      <p className="font-sans text-[14px] text-[#757575] mb-2">
        Your account has been created successfully.
      </p>
      <p className="font-sans text-[13px] text-[#2E7D32] font-semibold mb-8">
        A welcome email has been sent to <span className="font-bold">{email}</span>
      </p>

      <button
        onClick={onShop}
        className="w-full h-[50px] bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-sans text-[15px] font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        Start Shopping
        <ArrowRight className="w-4 h-4" />
      </button>

      <Link
        href="/account"
        className="mt-3 font-sans text-[13px] text-[#757575] hover:text-[#2E7D32] transition-colors"
      >
        View my account →
      </Link>
    </motion.div>
  );
}

// ── Main Signup Form ──────────────────────────────────────────────────────────
function SignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [successData, setSuccessData] = useState<{ name: string; email: string } | null>(null);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    mode: 'onChange',
  });

  const passwordValue = watch('password', '');

  const getPasswordStrength = (pass: string) => {
    let score = 0;
    if (!pass) return score;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const strength = getPasswordStrength(passwordValue);
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'text-red-500', 'text-orange-500', 'text-yellow-600', 'text-green-600'][strength];

  const handleSession = async (idToken: string) => {
    const res = await fetch('/api/auth/customer-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to create session');
    }
  };

  const sendWelcomeEmail = async (name: string, email: string) => {
    try {
      await fetch('/api/auth/welcome-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
    } catch {
      // Silent — don't block signup if email fails
    }
  };

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true);
    setError('');
    try {
      // 1. Create Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // 2. Update profile
      await updateProfile(user, { displayName: data.name });

      // 3. Save to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: data.name,
        email: data.email,
        createdAt: serverTimestamp(),
        role: 'customer',
        phone: null,
        photoURL: null,
      });

      // 4. Create session cookie
      const idToken = await user.getIdToken();
      await handleSession(idToken);

      // 5. Send welcome email (non-blocking)
      await sendWelcomeEmail(data.name, data.email);

      // 6. Show success screen
      setSuccessData({ name: data.name, email: data.email });
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Sign in instead.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password must be at least 8 characters.');
      } else {
        setError('Something went wrong. Please try again.');
      }
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsGoogleLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('profile');
      provider.addScope('email');
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if first-time Google user
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);

      const isNew = !userDoc.exists();
      if (isNew) {
        await setDoc(userRef, {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          createdAt: serverTimestamp(),
          role: 'customer',
          photoURL: user.photoURL,
        });
        // Send welcome email for first-time Google signups
        if (user.email) await sendWelcomeEmail(user.displayName || '', user.email);
      }

      // Create session
      const idToken = await user.getIdToken();
      await handleSession(idToken);

      // Redirect immediately for Google (no success screen needed — already has Google account)
      router.push(redirect);
      router.refresh();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        // silent — user closed popup
      } else if (err.code === 'auth/popup-blocked') {
        setError('Popup was blocked by your browser. Please allow popups and try again.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized in Firebase. Go to Firebase Console → Authentication → Settings → Authorized Domains and add localhost.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Google sign-in is not enabled. Please enable it in Firebase Console → Authentication → Sign-in method.');
      } else {
        setError(`Google sign-in failed: ${err.code || err.message || 'unknown error'}`);
      }
      setIsGoogleLoading(false);
    }
  };

  // ── Show success screen after email signup ─────────────────────────────
  if (successData) {
    return (
      <SuccessScreen
        name={successData.name}
        email={successData.email}
        onShop={() => {
          router.push(redirect);
          router.refresh();
        }}
      />
    );
  }

  const inputCls = 'w-full h-12 px-4 rounded-xl border border-[#E0E0E0] bg-white font-sans text-[15px] focus:outline-none focus:border-[#2E7D32] focus:ring-1 focus:ring-[#2E7D32] transition-colors';
  const labelCls = 'block font-sans text-[13px] font-medium text-[#1A1A1A] mb-1.5';
  const errorCls = 'text-red-500 text-[12px] font-sans mt-1';

  return (
    <div className="w-full max-w-[440px] bg-white rounded-2xl p-10 shadow-[0_2px_16px_rgba(0,0,0,0.08)]">

      {/* Header */}
      <div className="flex flex-col items-center mb-8">
        <div className="flex items-center gap-2 mb-6">
          <ShoppingBag className="w-6 h-6 text-[#2E7D32]" />
          <span className="font-sans text-[20px] font-extrabold text-[#1A1A1A] tracking-tight">Super Mart</span>
        </div>
        <h1 className="font-sans text-[24px] font-extrabold text-[#1A1A1A] mb-2">Create your account</h1>
        <p className="font-sans text-[14px] text-[#757575]">
          Already have an account?{' '}
          <Link href={`/auth/login?redirect=${encodeURIComponent(redirect)}`} className="text-[#2E7D32] font-semibold hover:underline">
            Sign in &rarr;
          </Link>
        </p>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-5 p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 font-sans text-[13px] text-center"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        {/* Full Name */}
        <div>
          <label className={labelCls}>Full Name</label>
          <input id="signup-name" type="text" placeholder="Your full name" {...register('name')} className={inputCls} />
          {errors.name && <p className={errorCls}>{errors.name.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label className={labelCls}>Email address</label>
          <input id="signup-email" type="email" placeholder="you@example.com" {...register('email')} className={inputCls} />
          {errors.email && <p className={errorCls}>{errors.email.message}</p>}
        </div>

        {/* Password */}
        <div>
          <label className={labelCls}>Password</label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Min. 8 characters"
              {...register('password')}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9E9E9E] hover:text-[#1A1A1A]"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className={errorCls}>{errors.password.message}</p>}

          {/* Strength Bar */}
          {passwordValue.length > 0 && (
            <div className="mt-2 space-y-1">
              <div className="flex gap-1 h-1">
                <div className={`flex-1 rounded-full transition-colors ${strength >= 1 ? 'bg-red-500' : 'bg-[#E0E0E0]'}`} />
                <div className={`flex-1 rounded-full transition-colors ${strength >= 2 ? 'bg-orange-500' : 'bg-[#E0E0E0]'}`} />
                <div className={`flex-1 rounded-full transition-colors ${strength >= 3 ? 'bg-yellow-500' : 'bg-[#E0E0E0]'}`} />
                <div className={`flex-1 rounded-full transition-colors ${strength >= 4 ? 'bg-green-500' : 'bg-[#E0E0E0]'}`} />
              </div>
              {strengthLabel && (
                <p className={`font-sans text-[11px] font-semibold ${strengthColor}`}>{strengthLabel} password</p>
              )}
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className={labelCls}>Confirm Password</label>
          <input id="signup-confirm" type="password" placeholder="Must match password" {...register('confirmPassword')} className={inputCls} />
          {errors.confirmPassword && <p className={errorCls}>{errors.confirmPassword.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading || isGoogleLoading}
          className="w-full h-[50px] mt-2 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-sans text-[15px] font-bold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</> : 'Create Account'}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="flex-1 h-[1px] bg-[#EEEEEE]" />
        <span className="font-sans text-[12px] font-semibold text-[#9E9E9E] uppercase tracking-widest">or</span>
        <div className="flex-1 h-[1px] bg-[#EEEEEE]" />
      </div>

      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={isLoading || isGoogleLoading}
        className="w-full h-[50px] bg-white border-[1.5px] border-[#EEEEEE] hover:bg-gray-50 text-[#1A1A1A] font-sans text-[14px] font-medium rounded-lg transition-colors flex items-center justify-center gap-3 disabled:opacity-50"
      >
        {isGoogleLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
        )}
        Continue with Google
      </button>

      <p className="mt-8 font-sans text-[11px] text-[#9E9E9E] text-center">
        By creating an account, you agree to our Terms of Service.
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="w-full max-w-[440px] bg-white rounded-2xl p-10 shadow-[0_2px_16px_rgba(0,0,0,0.08)] flex justify-center items-center h-[500px]">
        <Loader2 className="w-8 h-8 animate-spin text-[#2E7D32]" />
      </div>
    }>
      <SignupContent />
    </Suspense>
  );
}

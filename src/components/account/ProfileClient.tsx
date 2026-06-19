'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Eye, EyeOff, Camera, KeyRound, ShieldAlert } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

interface ProfileClientProps {
  uid: string;
  name: string;
  email: string;
  phone: string;
  photoURL: string | null;
  isGoogleUser: boolean;
}

// Zod schemas
const personalInfoSchema = z.object({
  name: z.string().min(2, 'Enter your full name (min 2 characters)'),
  phone: z.string()
    .regex(/^\+?[\d\s\-()]{7,15}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('')),
});

type PersonalInfoValues = z.infer<typeof personalInfoSchema>;

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least 1 uppercase letter')
    .regex(/[0-9]/, 'Must contain at least 1 number'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type PasswordValues = z.infer<typeof passwordSchema>;

export default function ProfileClient({
  uid,
  name,
  email,
  phone,
  photoURL,
  isGoogleUser,
}: ProfileClientProps) {
  const showToast = useToastStore((s) => s.showToast);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States
  const [currentPhotoURL, setCurrentPhotoURL] = useState<string | null>(photoURL);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [profileSaveLoading, setProfileSaveLoading] = useState(false);
  const [passwordSaveLoading, setPasswordSaveLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Password toggles
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // React Hook Forms
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<PersonalInfoValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: { name, phone },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    watch,
    setError: setPasswordError,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
  });

  const newPasswordValue = watch('newPassword', '');

  // Calculate password strength score (0 to 4)
  const calculateStrength = (pwd: string): number => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[!@#$%^&*]/.test(pwd)) score++;
    return score;
  };

  const strength = calculateStrength(newPasswordValue);

  // Handlers
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast('Image must be under 2MB', 'error');
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Only JPEG, PNG, WebP allowed', 'error');
      return;
    }

    setIsUploadingPhoto(true);
    setImageError(false);

    try {
      const { getStorage, ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
      const { storage } = await import('@/lib/firebase');

      const ext = file.name.split('.').pop() || 'jpg';
      const storageRef = ref(storage, `users/${uid}/avatar.${ext}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      // Update Firestore via PATCH API
      const res = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoURL: downloadURL }),
      });

      if (!res.ok) throw new Error('Firestore update failed');

      // Update Firebase Auth client-side
      const { updateProfile } = await import('firebase/auth');
      const { auth } = await import('@/lib/firebase');
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: downloadURL });
      }

      setCurrentPhotoURL(downloadURL);
      showToast('Profile photo updated successfully!', 'success');
    } catch (err) {
      console.error('[Profile] Photo upload failed:', err);
      showToast('Failed to upload photo. Please try again.', 'error');
    } finally {
      setIsUploadingPhoto(false);
      if (e.target) e.target.value = '';
    }
  };

  const onProfileSave = async (values: PersonalInfoValues) => {
    setProfileSaveLoading(true);
    try {
      const res = await fetch('/api/account/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: values.name, phone: values.phone }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Firestore save failed');
      }

      const { updateProfile } = await import('firebase/auth');
      const { auth } = await import('@/lib/firebase');
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: values.name });
      }

      showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      console.error('[Profile] Save failed:', err);
      showToast(err.message || 'Failed to save profile.', 'error');
    } finally {
      setProfileSaveLoading(false);
    }
  };

  const onPasswordSave = async (values: PasswordValues) => {
    setPasswordSaveLoading(true);
    try {
      const { reauthenticateWithCredential, EmailAuthProvider, updatePassword } = await import('firebase/auth');
      const { auth } = await import('@/lib/firebase');

      if (!auth.currentUser) throw new Error('Not logged in');

      // Re-authenticate
      const credential = EmailAuthProvider.credential(email, values.currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Update password
      await updatePassword(auth.currentUser, values.newPassword);
      showToast('Password updated successfully!', 'success');
      resetPasswordForm();
    } catch (err: any) {
      console.error('[Profile] Password update failed:', err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setPasswordError('currentPassword', { message: 'Current password is incorrect' });
      } else if (err.code === 'auth/weak-password') {
        setPasswordError('newPassword', { message: 'New password is too weak' });
      } else if (err.code === 'auth/too-many-requests') {
        showToast('Too many attempts. Please try again later.', 'error');
      } else {
        showToast('Failed to update password. Please try again.', 'error');
      }
    } finally {
      setPasswordSaveLoading(false);
    }
  };

  const initialLetter = name.charAt(0).toUpperCase() || '?';

  return (
    <div className="space-y-6">
      
      {/* SECTION 1: PERSONAL INFORMATION */}
      <section className="bg-white border border-[#EEEEEE] rounded-xl p-6 shadow-sm font-sans">
        <h2 className="font-display text-[18px] font-bold text-[#1A1A1A] mb-5">
          Personal Information
        </h2>

        {/* Avatar Section */}
        <div className="flex flex-row items-center gap-5 pb-5 border-b border-[#F5F5F5] mb-6">
          <div className="relative w-20 h-20 rounded-full overflow-hidden border border-[#EEEEEE] bg-[#F5F5F5] flex-shrink-0 flex items-center justify-center">
            {currentPhotoURL && !imageError ? (
              <img
                src={currentPhotoURL}
                alt={name}
                className="object-cover w-full h-full"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full bg-[#2E7D32] text-white flex items-center justify-center font-display text-[32px] font-bold">
                {initialLetter}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <span className="block font-sans text-[14px] font-semibold text-[#1A1A1A]">
              Profile Photo
            </span>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingPhoto}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#2E7D32] hover:bg-[#F4FAF4] text-[#2E7D32] text-[12px] font-bold rounded-lg transition-colors disabled:opacity-50"
            >
              {isUploadingPhoto ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5" />
                  Change Photo
                </>
              )}
            </button>
          </div>
        </div>

        {/* Profile Info Form */}
        <form onSubmit={handleProfileSubmit(onProfileSave)} className="space-y-4 max-w-lg">
          
          <div className="space-y-1">
            <label htmlFor="profile-name" className="block text-[13px] font-medium text-[#1A1A1A]">
              Full Name *
            </label>
            <input
              id="profile-name"
              type="text"
              {...registerProfile('name')}
              className="w-full h-11 px-3.5 bg-white border border-[#EEEEEE] focus:border-[#2E7D32] rounded-lg text-[14px] text-[#1A1A1A] outline-none transition-colors"
            />
            {profileErrors.name && (
              <p className="text-[12px] text-[#C62828] mt-1">{profileErrors.name.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-email" className="block text-[13px] font-medium text-[#1A1A1A]">
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              readOnly
              className="w-full h-11 px-3.5 bg-[#F5F5F5] border border-[#EEEEEE] rounded-lg text-[14px] text-[#78786C] cursor-not-allowed outline-none"
            />
            <span className="block text-[11px] text-[#78786C] mt-0.5">
              (Your login email — cannot be changed)
            </span>
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-phone" className="block text-[13px] font-medium text-[#1A1A1A]">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              placeholder="+91 98765 43210"
              {...registerProfile('phone')}
              className="w-full h-11 px-3.5 bg-white border border-[#EEEEEE] focus:border-[#2E7D32] rounded-lg text-[14px] text-[#1A1A1A] outline-none transition-colors"
            />
            <span className="block text-[11px] text-[#78786C] mt-0.5">
              Used for delivery contact and support
            </span>
            {profileErrors.phone && (
              <p className="text-[12px] text-[#C62828] mt-1">{profileErrors.phone.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={profileSaveLoading}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-6 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-display text-[14px] font-bold rounded-lg transition-colors shadow-sm disabled:opacity-50 mt-2"
          >
            {profileSaveLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </button>

        </form>
      </section>

      {/* SECTION 2: CHANGE PASSWORD */}
      <section className="bg-white border border-[#EEEEEE] rounded-xl p-6 shadow-sm font-sans">
        <h2 className="font-display text-[18px] font-bold text-[#1A1A1A] mb-5">
          Change Password
        </h2>

        {isGoogleUser ? (
          <div className="bg-[#F5F5F5] border border-[#EEEEEE] rounded-xl p-4 flex gap-3.5 items-start max-w-lg">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.755 1.058 15.018 0 12 0 7.37 0 3.395 2.668 1.43 6.555l3.837 3.21z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.275c0-.825-.074-1.62-.21-2.387H12v4.513h6.458c-.278 1.462-1.099 2.7-2.336 3.533l3.626 2.81c2.122-1.955 3.342-4.832 3.342-8.469z"
              />
              <path
                fill="#FBBC05"
                d="M5.266 14.235a7.086 7.086 0 0 1 0-4.47l-3.837-3.21c-.815 1.62-1.28 3.447-1.28 5.445s.465 3.825 1.28 5.445l3.837-3.21z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.97-1.075 7.96-2.915l-3.626-2.81c-1.004.673-2.289 1.077-4.334 1.077-3.923 0-7.245-2.651-8.432-6.216L1.43 16.345C3.395 21.332 7.37 24 12 24z"
              />
            </svg>
            <p className="text-[13px] text-[#78786C] leading-relaxed">
              Your account uses Google Sign-In. Your password is managed by Google — you can change it at{' '}
              <a
                href="https://myaccount.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2E7D32] hover:underline font-semibold"
              >
                myaccount.google.com
              </a>
            </p>
          </div>
        ) : (
          <form onSubmit={handlePasswordSubmit(onPasswordSave)} className="space-y-4 max-w-lg">
            
            {/* Current Password */}
            <div className="space-y-1">
              <label htmlFor="current-pw" className="block text-[13px] font-medium text-[#1A1A1A]">
                Current Password *
              </label>
              <div className="relative">
                <input
                  id="current-pw"
                  type={showCurrentPw ? 'text' : 'password'}
                  {...registerPassword('currentPassword')}
                  className="w-full h-11 pl-3.5 pr-10 bg-white border border-[#EEEEEE] focus:border-[#2E7D32] rounded-lg text-[14px] text-[#1A1A1A] outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw(!showCurrentPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78786C] hover:text-black transition-colors"
                >
                  {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordErrors.currentPassword && (
                <p className="text-[12px] text-[#C62828] mt-1">{passwordErrors.currentPassword.message}</p>
              )}
            </div>

            {/* New Password */}
            <div className="space-y-1">
              <label htmlFor="new-pw" className="block text-[13px] font-medium text-[#1A1A1A]">
                New Password *
              </label>
              <div className="relative">
                <input
                  id="new-pw"
                  type={showNewPw ? 'text' : 'password'}
                  {...registerPassword('newPassword')}
                  className="w-full h-11 pl-3.5 pr-10 bg-white border border-[#EEEEEE] focus:border-[#2E7D32] rounded-lg text-[14px] text-[#1A1A1A] outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw(!showNewPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78786C] hover:text-black transition-colors"
                >
                  {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength bar */}
              <div className="pt-2 space-y-1.5">
                <div className="flex gap-1">
                  {[...Array(4)].map((_, idx) => {
                    let bgClass = 'bg-[#EEEEEE]';
                    if (idx < strength) {
                      if (strength === 1) bgClass = 'bg-[#C62828]';
                      else if (strength === 2) bgClass = 'bg-[#E65100]';
                      else if (strength === 3) bgClass = 'bg-[#FBC02D]';
                      else bgClass = 'bg-[#2E7D32]';
                    }
                    return (
                      <div key={idx} className={`flex-1 h-1 rounded-full transition-colors duration-300 ${bgClass}`} />
                    );
                  })}
                </div>
                {newPasswordValue && (
                  <span
                    className={`block text-[11px] font-semibold transition-colors duration-300 ${
                      strength === 1 ? 'text-[#C62828]' :
                      strength === 2 ? 'text-[#E65100]' :
                      strength === 3 ? 'text-[#FBC02D]' : 'text-[#2E7D32]'
                    }`}
                  >
                    {strength === 1 ? 'Weak' :
                     strength === 2 ? 'Fair' :
                     strength === 3 ? 'Good' : 'Strong'}
                  </span>
                )}
              </div>

              {passwordErrors.newPassword && (
                <p className="text-[12px] text-[#C62828] mt-1">{passwordErrors.newPassword.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label htmlFor="confirm-pw" className="block text-[13px] font-medium text-[#1A1A1A]">
                Confirm New Password *
              </label>
              <div className="relative">
                <input
                  id="confirm-pw"
                  type={showConfirmPw ? 'text' : 'password'}
                  {...registerPassword('confirmPassword')}
                  className="w-full h-11 pl-3.5 pr-10 bg-white border border-[#EEEEEE] focus:border-[#2E7D32] rounded-lg text-[14px] text-[#1A1A1A] outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw(!showConfirmPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78786C] hover:text-black transition-colors"
                >
                  {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordErrors.confirmPassword && (
                <p className="text-[12px] text-[#C62828] mt-1">{passwordErrors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={passwordSaveLoading}
              className="inline-flex items-center justify-center gap-1.5 h-11 px-5 border border-[#2E7D32] hover:bg-[#F4FAF4] text-[#2E7D32] font-display text-[13px] font-bold rounded-lg transition-colors mt-2"
            >
              {passwordSaveLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <KeyRound className="w-3.5 h-3.5" />
                  Update Password
                </>
              )}
            </button>

          </form>
        )}
      </section>

      {/* SECTION 3: ACCOUNT INFORMATION */}
      <section className="bg-white border border-[#EEEEEE] rounded-xl p-6 shadow-sm font-sans">
        <h2 className="font-display text-[16px] font-bold text-[#1A1A1A] mb-4">
          Account Information
        </h2>

        <div className="divide-y divide-[#F5F5F5] max-w-lg text-[13px]">
          <div className="flex justify-between py-2.5">
            <span className="text-[#78786C]">Account type</span>
            <span className="text-[#1A1A1A] font-semibold">Customer</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-[#78786C]">Sign-in method</span>
            <span className="text-[#1A1A1A] font-semibold">
              {isGoogleUser ? 'Google Sign-In' : 'Email & Password'}
            </span>
          </div>
        </div>
      </section>

    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Loader2, ChevronDown } from 'lucide-react';
import { INDIAN_STATES } from '@/store/checkoutStore';
import { useToastStore } from '@/store/toastStore';
import { Address } from './AddressCard';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingAddress: Address | null;
  onSaved: () => void;
}

// Zod Schema
const addressFormSchema = z.object({
  name: z.string().min(2, 'Enter recipient name'),
  phone: z.string().regex(/^\d{10}$/, 'Enter valid 10-digit number'),
  addressLine1: z.string().min(5, 'Enter house/flat number and street'),
  addressLine2: z.string().optional().or(z.literal('')),
  city: z.string().min(2, 'Enter city'),
  state: z.string().min(1, 'Select state'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter valid 6-digit pincode'),
  type: z.enum(['home', 'work', 'other']),
});

type AddressFormValues = z.infer<typeof addressFormSchema>;

export default function AddressModal({
  isOpen,
  onClose,
  editingAddress,
  onSaved,
}: AddressModalProps) {
  const showToast = useToastStore((s) => s.showToast);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      name: '',
      phone: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      type: 'home',
    },
  });

  // Reset form when modal opens or editing address changes
  useEffect(() => {
    if (isOpen) {
      if (editingAddress) {
        reset({
          name: editingAddress.name,
          phone: editingAddress.phone,
          addressLine1: editingAddress.addressLine1,
          addressLine2: editingAddress.addressLine2 || '',
          city: editingAddress.city,
          state: editingAddress.state,
          pincode: editingAddress.pincode,
          type: editingAddress.type,
        });
      } else {
        reset({
          name: '',
          phone: '',
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          pincode: '',
          type: 'home',
        });
      }
    }
  }, [isOpen, editingAddress, reset]);

  const onSubmit = async (values: AddressFormValues) => {
    setIsSaving(true);
    try {
      if (editingAddress) {
        // Update existing address
        const res = await fetch('/api/account/addresses', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ addressId: editingAddress.id, ...values }),
        });
        if (!res.ok) throw new Error('Update failed');
        showToast('Address updated!', 'success');
      } else {
        // Create new address
        const res = await fetch('/api/account/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });
        if (!res.ok) throw new Error('Add failed');
        showToast('Address added!', 'success');
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error('[AddressModal] Save failed:', err);
      showToast('Failed to save address. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const inputBase =
    'w-full h-11 px-3.5 bg-white border border-[#EEEEEE] focus:border-[#2E7D32] rounded-lg text-[13px] text-[#1A1A1A] outline-none transition-colors';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative w-full max-w-[480px] max-h-[calc(100vh-64px)] overflow-y-auto bg-white border border-[#EEEEEE] rounded-xl p-7 shadow-xl z-10 flex flex-col font-sans"
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-display text-[20px] font-bold text-[#1A1A1A]">
                {editingAddress ? 'Edit Address' : 'Add New Address'}
              </h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#78786C] hover:bg-[#F5F5F5] hover:text-black transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Address Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              
              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
                  Full Name *
                </label>
                <input
                  type="text"
                  placeholder="Recipient Name"
                  {...register('name')}
                  className={inputBase}
                />
                {errors.name && (
                  <p className="text-[12px] text-[#C62828] mt-1">{errors.name.message}</p>
                )}
              </div>

              {/* Phone Number */}
              <div className="space-y-1">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  placeholder="10-digit Phone"
                  maxLength={10}
                  {...register('phone')}
                  className={inputBase}
                />
                {errors.phone && (
                  <p className="text-[12px] text-[#C62828] mt-1">{errors.phone.message}</p>
                )}
              </div>

              {/* Address Line 1 */}
              <div className="space-y-1">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
                  Address Line 1 *
                </label>
                <input
                  type="text"
                  placeholder="House/Flat no., Building, Street"
                  {...register('addressLine1')}
                  className={inputBase}
                />
                {errors.addressLine1 && (
                  <p className="text-[12px] text-[#C62828] mt-1">{errors.addressLine1.message}</p>
                )}
              </div>

              {/* Address Line 2 */}
              <div className="space-y-1">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
                  Address Line 2 (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Area, Colony, Landmark (optional)"
                  {...register('addressLine2')}
                  className={inputBase}
                />
              </div>

              {/* Row with City, State, Pincode */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* City */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
                    City *
                  </label>
                  <input
                    type="text"
                    {...register('city')}
                    className={inputBase}
                  />
                  {errors.city && (
                    <p className="text-[12px] text-[#C62828] mt-1">{errors.city.message}</p>
                  )}
                </div>

                {/* State */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
                    State *
                  </label>
                  <div className="relative">
                    <select
                      {...register('state')}
                      className={`${inputBase} appearance-none pr-8 cursor-pointer`}
                    >
                      <option value="">Select State</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78786C] pointer-events-none" />
                  </div>
                  {errors.state && (
                    <p className="text-[12px] text-[#C62828] mt-1">{errors.state.message}</p>
                  )}
                </div>

                {/* Pincode */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    {...register('pincode')}
                    className={inputBase}
                  />
                  {errors.pincode && (
                    <p className="text-[12px] text-[#C62828] mt-1">{errors.pincode.message}</p>
                  )}
                </div>

              </div>

              {/* Address Type radio group */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
                  Address Type
                </label>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <div className="flex gap-3">
                      {(['home', 'work', 'other'] as const).map((t) => {
                        const isSelected = field.value === t;
                        const iconText = t === 'home' ? '🏠 Home' : t === 'work' ? '🏢 Work' : '📍 Other';
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => field.onChange(t)}
                            className={`flex-1 h-9 font-display text-[13px] font-medium rounded-full transition-all border ${
                              isSelected
                                ? 'bg-[#2E7D32] text-white border-[#2E7D32] shadow-sm'
                                : 'bg-white text-[#78786C] border-[#EEEEEE] hover:bg-[#F5F5F5] hover:text-black'
                            }`}
                          >
                            {iconText}
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
              </div>

              {/* Save Button */}
              <button
                type="submit"
                disabled={isSaving}
                className="w-full h-11 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-display text-[14px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm mt-6"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Saving...
                  </>
                ) : editingAddress ? (
                  'Save Changes'
                ) : (
                  'Add Address'
                )}
              </button>

            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

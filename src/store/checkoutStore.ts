import { create } from 'zustand';

export type DeliveryAddress = {
  id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

interface CheckoutStore {
  // Selected address for this session
  selectedAddress: DeliveryAddress | null;
  setSelectedAddress: (address: DeliveryAddress | null) => void;

  // Order processing state
  isProcessing: boolean;
  setIsProcessing: (v: boolean) => void;

  // After order is placed
  lastOrderId: string | null;
  setLastOrderId: (id: string | null) => void;

  // Active step (1 = Delivery, 2 = Review, 3 = Payment)
  activeStep: number;
  setActiveStep: (step: number) => void;

  // Reset to initial state
  reset: () => void;
}

export const useCheckoutStore = create<CheckoutStore>((set) => ({
  selectedAddress: null,
  setSelectedAddress: (address) => set({ selectedAddress: address }),

  isProcessing: false,
  setIsProcessing: (v) => set({ isProcessing: v }),

  lastOrderId: null,
  setLastOrderId: (id) => set({ lastOrderId: id }),

  activeStep: 1,
  setActiveStep: (step) => set({ activeStep: step }),

  reset: () =>
    set({
      selectedAddress: null,
      isProcessing: false,
      lastOrderId: null,
      activeStep: 1,
    }),
}));

/** Indian states for address form dropdown */
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

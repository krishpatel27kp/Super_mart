import { Timestamp } from 'firebase/firestore';

export type SiteSettings = {
  whatsappNumber: string;        // e.g. "919876543210" (country code + number, no +)
  adminEmail: string;            // email where new order notifications are sent
  phone: string;                 // shown on About page
  contactEmail: string;          // shown on About page
  location: string;              // city/state shown on About page
  customerCarePhone: string;     // shown on Contact page and Footer
  returnPolicyDays: number;      // return policy days
  minOrderQtyGlobal: number;     // fallback if product has no minOrderQty
  storeName: string;             // Store Name (e.g. "Super Mart")
  storeTagline: string;          // Store Tagline (e.g. "Shop Smarter, Live Better")
  freeDeliveryAbove: number;     // Free delivery threshold in ₹
  deliveryCharge: number;        // Standard delivery charge in ₹
  returnPolicyNote?: string;     // Detailed return policy note
  updatedAt: Date;
};

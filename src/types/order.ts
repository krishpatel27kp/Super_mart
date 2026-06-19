import { Timestamp } from 'firebase/firestore';

export type OrderStatus = 'received' | 'confirmed' | 'in_production' | 'shipped' | 'delivered' | 'cancelled';

export type Order = {
  id: string;                    // "EWB-28471" — shown to customer as their Order ID
  friendlyId?: string;           // Alias for id, used in some admin views
  customerName: string;
  phone: string;
  whatsappNumber: string;
  email: string | null;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  productId: string;
  productName: string;           // "Paper Water Bottle — Classic 500ml"
  capacity: string;              // "500ml"
  quantity: number;
  designId: string;              // "plain" or design ID from product
  designName: string;            // "Plain" or "Nature Print" etc
  notes: string | null;
  status: OrderStatus;           // "received" | "confirmed" | "in_production" | "shipped" | "delivered" | "cancelled"
  agreedPricePerUnit: number | null;   // admin fills this after calling customer
  courierName: string | null;    // admin fills when shipped
  trackingNumber: string | null; // admin fills when shipped
  adminNotes: string | null;     // internal notes for admin only
  createdAt: Date;
  updatedAt: Date;
};

import { adminDb } from './firebase-admin';
import type { Order, Product, SiteSettings, OrderStatus } from '@/types';

const ORDERS_COLLECTION = 'orders';
const PRODUCTS_COLLECTION = 'products';
const SETTINGS_COLLECTION = 'settings';

// Helper to generate a friendly ID: EWB- + 5 random digits
const generateFriendlyOrderId = () => {
  const digits = Math.floor(10000 + Math.random() * 90000);
  return `EWB-${digits}`;
};

// ORDERS
export async function createOrder(data: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const orderId = generateFriendlyOrderId();
  const now = new Date();
  
  const orderData: Order = {
    ...data,
    id: orderId,
    createdAt: now,
    updatedAt: now,
  } as Order;

  await adminDb.collection(ORDERS_COLLECTION).doc(orderId).set(orderData);
  return orderId;
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  // Directly try to get by document ID (which we set to the friendly ID)
  const docSnap = await adminDb.collection(ORDERS_COLLECTION).doc(orderId).get();

  if (docSnap.exists) {
    const data = docSnap.data()!;
    return {
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
    } as Order;
  }
  
  // Fallback: search by 'id' field
  const querySnapshot = await adminDb.collection(ORDERS_COLLECTION)
    .where('id', '==', orderId)
    .limit(1)
    .get();

  if (!querySnapshot.empty) {
    const data = querySnapshot.docs[0].data();
    return {
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
    } as Order;
  }

  return null;
}

export async function getAllOrders(limitCount?: number): Promise<Order[]> {
  let queryRef = adminDb.collection(ORDERS_COLLECTION).orderBy('createdAt', 'desc');
  if (limitCount) {
    queryRef = queryRef.limit(limitCount);
  }
  const querySnapshot = await queryRef.get();
  return querySnapshot.docs.map(docSnap => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
    } as Order;
  });
}

// Aliases for Admin Panel compatibility
export const fetchRecentOrders = getAllOrders;

export async function updateOrderStatus(
  orderId: string,
  updates: Partial<Order> | OrderStatus
): Promise<boolean> {
  try {
    const docRef = adminDb.collection(ORDERS_COLLECTION).doc(orderId);
    const updateData = typeof updates === 'string' ? { status: updates } : updates;
    
    await docRef.update({
      ...updateData,
      updatedAt: new Date()
    });
    return true;
  } catch (error) {
    console.error("Error updating order status:", error);
    return false;
  }
}

export const updateStatusInFirestore = updateOrderStatus;

// PRODUCTS
export async function getAllProducts(): Promise<Product[]> {
  // We fetch products sorted by date, but filter for visibility in-memory
  // to avoid requiring a composite index in Firestore.
  const querySnapshot = await adminDb.collection(PRODUCTS_COLLECTION)
    .orderBy('createdAt', 'desc')
    .get();

  return querySnapshot.docs
    .map(docSnap => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
      } as Product;
    })
    .filter(product => product.isVisible);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const docSnap = await adminDb.collection(PRODUCTS_COLLECTION).doc(slug).get();

  if (docSnap.exists) {
    const data = docSnap.data()!;
    return {
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
    } as Product;
  }

  // Fallback: search by slug field
  const querySnapshot = await adminDb.collection(PRODUCTS_COLLECTION)
    .where('slug', '==', slug)
    .limit(1)
    .get();

  if (!querySnapshot.empty) {
    const data = querySnapshot.docs[0].data();
    return {
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
    } as Product;
  }

  return null;
}

export async function getAllProductsAdmin(): Promise<Product[]> {
  const querySnapshot = await adminDb.collection(PRODUCTS_COLLECTION)
    .orderBy('createdAt', 'desc')
    .get();

  return querySnapshot.docs.map(docSnap => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
    } as Product;
  });
}

// Aliases for Admin Panel compatibility
export const fetchAllProducts = getAllProductsAdmin;

export async function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const id = product.slug || `prod-${Math.random().toString(36).substring(2, 9)}`;
  const now = new Date();
  
  const productData: any = {
    ...product,
    id,
    createdAt: now,
    updatedAt: now,
  };
  
  await adminDb.collection(PRODUCTS_COLLECTION).doc(id).set(productData);
  return id;
}

// SETTINGS
export async function getSiteSettings(): Promise<SiteSettings> {
  const docSnap = await adminDb.collection(SETTINGS_COLLECTION).doc('site').get();

  // Default values
  const defaults: SiteSettings = {
    whatsappNumber: "919876543210",
    adminEmail: "admin@ecowaterbottle.com",
    phone: "+91 98765 43210",
    contactEmail: "hello@supermart.com",
    location: "Mumbai, Maharashtra",
    customerCarePhone: "1800-SUPER-MART",
    returnPolicyDays: 7,
    minOrderQtyGlobal: 1,
    storeName: "Super Mart",
    storeTagline: "Shop Smarter, Live Better",
    freeDeliveryAbove: 499,
    deliveryCharge: 49,
    returnPolicyNote: "Items must be in original packaging. Electronics non-returnable.",
    updatedAt: new Date()
  };

  if (docSnap.exists) {
    const data = docSnap.data()!;
    return {
      ...defaults,
      ...data,
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt || defaults.updatedAt,
    } as SiteSettings;
  }
  
  return defaults;
}

export async function updateSiteSettings(data: Partial<SiteSettings>): Promise<void> {
  const docRef = adminDb.collection(SETTINGS_COLLECTION).doc('site');
  await docRef.set({
    ...data,
    updatedAt: new Date()
  }, { merge: true });
}

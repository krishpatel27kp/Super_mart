import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, Timestamp } from 'firebase/firestore';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env.local
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const seedProducts = [
  {
    id: 'classic-500ml',
    slug: 'classic-500ml',
    name: 'Eco Paper Water Bottle — Classic 500ml',
    description: 'Eco-friendly paper water bottle made with FSC-certified paper and a food-safe lining. Perfect for events, offices, and everyday hydration.',
    brand: 'EcoWare',
    category: 'Drinkware',
    tags: ['eco', 'paper', 'bottle', 'biodegradable', 'sustainable'],
    images: ['/images/products/classic.png'],
    price: 45,
    mrp: 60,
    stock: 200,
    rating: 4.3,
    reviewCount: 128,
    specifications: [
      { key: 'Material', value: 'FSC-certified paper' },
      { key: 'Capacity', value: '500ml' },
      { key: 'Lining', value: 'Food-safe PE coating' },
      { key: 'Weight', value: '18g' },
    ],
    highlights: [
      '100% biodegradable and compostable',
      'Food-safe inner lining — no plastic taste',
      'Custom printing available for bulk orders',
    ],
    deliveryDays: 5,
    returnDays: 7,
    isFeatured: true,
    isVisible: true,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  },
  {
    id: 'premium-750ml',
    slug: 'premium-750ml',
    name: 'Eco Paper Water Bottle — Premium 750ml',
    description: 'High-quality premium paper water bottle with superior insulation properties. Built for extended outdoor use and travel.',
    brand: 'EcoWare',
    category: 'Drinkware',
    tags: ['eco', 'paper', 'bottle', 'premium', 'insulated'],
    images: ['/images/products/premium.png'],
    price: 65,
    mrp: 99,
    stock: 150,
    rating: 4.6,
    reviewCount: 84,
    specifications: [
      { key: 'Material', value: 'Premium FSC-certified paper' },
      { key: 'Capacity', value: '750ml' },
      { key: 'Lining', value: 'Double food-safe PE coating' },
      { key: 'Weight', value: '24g' },
    ],
    highlights: [
      'Double-layer insulation for hot and cold drinks',
      'Premium grade paper — no leakage up to 8 hours',
      'Suitable for corporate gifting and events',
    ],
    deliveryDays: 5,
    returnDays: 7,
    isFeatured: true,
    isVisible: true,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  },
  {
    id: 'mini-250ml',
    slug: 'mini-250ml',
    name: 'Eco Paper Water Bottle — Mini 250ml',
    description: 'Compact paper water bottle, perfect for events, flights, and distribution at scale. Lightweight and easy to carry.',
    brand: 'EcoWare',
    category: 'Drinkware',
    tags: ['eco', 'paper', 'bottle', 'mini', 'compact', 'events'],
    images: ['/images/products/mini.png'],
    price: 35,
    mrp: 50,
    stock: 500,
    rating: 4.1,
    reviewCount: 217,
    specifications: [
      { key: 'Material', value: 'FSC-certified paper' },
      { key: 'Capacity', value: '250ml' },
      { key: 'Lining', value: 'Food-safe PE coating' },
      { key: 'Weight', value: '12g' },
    ],
    highlights: [
      'Ideal for airlines, events, and hotel rooms',
      'Compact stackable design for easy storage',
      'Minimum order: 200 units with custom print',
    ],
    deliveryDays: 5,
    returnDays: 7,
    isFeatured: false,
    isVisible: true,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  },
];

const seedSettings = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '916354019156',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@supermart.com',
  phone: '+91 98765 43210',
  contactEmail: 'hello@supermart.com',
  location: 'Mumbai, Maharashtra',
  customerCarePhone: '1800-SUPER-MART',
  returnPolicyDays: 7,
  minOrderQtyGlobal: 1,
  updatedAt: Timestamp.now(),
};

async function seed() {
  console.log('Seeding Firestore...');

  for (const product of seedProducts) {
    console.log(`Seeding Product: ${product.name}`);
    await setDoc(doc(db, 'products', product.id), product);
  }

  console.log('Seeding Settings...');
  await setDoc(doc(db, 'settings', 'site'), seedSettings);

  console.log('Seeding complete!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  brand: string;              // "Samsung", "Nike", "Generic"
  category: string;           // "Electronics", "Clothing", "Home & Kitchen"
  tags: string[];             // ["wireless", "bluetooth"] — for search
  images: string[];           // array of Firebase Storage URLs
  price: number;              // actual selling price (what customer pays)
  mrp: number;                // max retail price — shown as strikethrough
  stock: number;              // 0 = out of stock
  rating: number;             // 0–5 (admin sets manually)
  reviewCount: number;        // admin sets manually
  specifications: { key: string; value: string }[];
  highlights: string[];       // bullet-point features on detail page
  deliveryDays: number;       // estimated delivery (default 5)
  returnDays: number;         // return window (default 7)
  isFeatured: boolean;
  isVisible: boolean;
  createdAt: any;
  updatedAt: any;
};

/** Returns discount percentage (0 if no discount) */
export function getDiscount(product: Product): number {
  if (!product.mrp || product.mrp <= product.price) return 0;
  return Math.round(((product.mrp - product.price) / product.mrp) * 100);
}

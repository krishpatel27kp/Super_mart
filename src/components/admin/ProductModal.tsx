'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Loader2, Upload, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';
import { z } from 'zod';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string | null; // null if creating, else product ID
  productData: any | null; // null if creating, else initial product object
  onSave: (payload: any) => void;
}

// Zod schema for client-side validation
const clientProductSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  slug: z.string().min(1, 'URL Slug is required'),
  description: z.string().min(1, 'Description is required'),
  brand: z.string().min(1, 'Brand is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.number().min(0, 'Selling Price must be 0 or greater'),
  mrp: z.number().min(1, 'M.R.P must be 1 or greater'),
  stock: z.number().int().min(0, 'Stock must be 0 or greater'),
  rating: z.number().min(0, 'Rating must be 0 or greater').max(5, 'Rating cannot exceed 5'),
  reviewCount: z.number().int().min(0, 'Review Count must be 0 or greater'),
  specifications: z.array(z.object({
    key: z.string().min(1, 'Specification key is required'),
    value: z.string().min(1, 'Specification value is required')
  })).default([]),
  highlights: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  isVisible: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
}).refine(data => data.price <= data.mrp, {
  message: "Selling price must be less than or equal to M.R.P",
  path: ["price"]
});

export default function ProductModal({
  isOpen,
  onClose,
  productId,
  productData,
  onSave,
}: ProductModalProps) {
  const showToast = useToastStore(s => s.showToast);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Form State ───────────────────────────────────────────────────────────
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('Generic');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('0');
  const [mrp, setMrp] = useState('0');
  const [stock, setStock] = useState('100');
  const [rating, setRating] = useState('4.0');
  const [reviewCount, setReviewCount] = useState('0');
  const [images, setImages] = useState<string[]>([]);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [highlightInput, setHighlightInput] = useState('');
  
  // Specs state
  const [specifications, setSpecifications] = useState<{ key: string; value: string }[]>([]);
  const [specKey, setSpecKey] = useState('');
  const [specValue, setSpecValue] = useState('');

  const [isVisible, setIsVisible] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Field validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form when productData changes
  useEffect(() => {
    if (isOpen) {
      if (productId && productData) {
        setName(productData.name || '');
        setSlug(productData.slug || '');
        setDescription(productData.description || '');
        setBrand(productData.brand || 'Generic');
        setCategory(productData.category || '');
        setPrice(String(productData.price ?? '0'));
        setMrp(String(productData.mrp ?? '0'));
        setStock(String(productData.stock ?? '0'));
        setRating(String(productData.rating ?? '4.0'));
        setReviewCount(String(productData.reviewCount ?? '0'));
        setImages(Array.isArray(productData.images) ? [...productData.images] : []);
        setHighlights(Array.isArray(productData.highlights) ? [...productData.highlights] : []);
        setSpecifications(Array.isArray(productData.specifications) ? [...productData.specifications] : []);
        setIsVisible(productData.isVisible !== false);
        setIsFeatured(productData.isFeatured === true);
      } else {
        // Reset to empty
        setName('');
        setSlug('');
        setDescription('');
        setBrand('Generic');
        setCategory('');
        setPrice('0');
        setMrp('0');
        setStock('100');
        setRating('4.0');
        setReviewCount('0');
        setImages([]);
        setHighlights([]);
        setSpecifications([]);
        setIsVisible(true);
        setIsFeatured(false);
      }
      setHighlightInput('');
      setSpecKey('');
      setSpecValue('');
      setErrors({});
    }
  }, [isOpen, productId, productData]);

  if (!isOpen) return null;

  // Real-time discount calculation
  const mrpNum = parseFloat(mrp) || 0;
  const priceNum = parseFloat(price) || 0;
  const discountPercent = mrpNum > priceNum ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : 0;

  // Stock status inline indicator info
  const stockNum = parseInt(stock) || 0;
  let stockIndicator = { dotColor: 'bg-red-500', text: 'Out of Stock', textColor: 'text-red-600' };
  if (stockNum > 10) {
    stockIndicator = { dotColor: 'bg-emerald-500', text: 'In Stock', textColor: 'text-emerald-600' };
  } else if (stockNum >= 1 && stockNum <= 10) {
    stockIndicator = { dotColor: 'bg-amber-500', text: 'Low Stock', textColor: 'text-amber-600' };
  }

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'products');

      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        throw new Error(b.error || 'Upload failed');
      }
      const { url } = await res.json();
      setImages(prev => [...prev, url]);
      showToast('Image uploaded successfully', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Upload failed', 'error');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  // Add Spec
  const addSpecification = () => {
    const k = specKey.trim();
    const v = specValue.trim();
    if (!k || !v) {
      showToast('Enter both key and value for specification', 'error');
      return;
    }
    if (specifications.some(spec => spec.key.toLowerCase() === k.toLowerCase())) {
      showToast('Specification key already exists', 'error');
      return;
    }
    setSpecifications(prev => [...prev, { key: k, value: v }]);
    setSpecKey('');
    setSpecValue('');
  };

  const removeSpecification = (idx: number) => {
    setSpecifications(prev => prev.filter((_, i) => i !== idx));
  };

  // Add Highlight
  const addHighlight = () => {
    const v = highlightInput.trim();
    if (v) {
      setHighlights(prev => [...prev, v]);
      setHighlightInput('');
    }
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitting(true);

    // Construct raw payload for Zod validation
    const rawPayload = {
      name: name.trim(),
      slug: slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      description: description.trim(),
      brand: brand.trim(),
      category: category.trim(),
      price: parseFloat(price) || 0,
      mrp: parseFloat(mrp) || 0,
      stock: parseInt(stock) ?? 0,
      rating: parseFloat(rating) || 0,
      reviewCount: parseInt(reviewCount) || 0,
      specifications,
      highlights,
      images,
      isVisible,
      isFeatured,
    };

    // Perform validation using Zod
    const validationResult = clientProductSchema.safeParse(rawPayload);

    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};
      validationResult.error.issues.forEach(issue => {
        const path = issue.path[0] as string;
        if (path) {
          fieldErrors[path] = issue.message;
        }
      });
      setErrors(fieldErrors);
      setSubmitting(false);
      showToast('Validation failed. Please correct form errors.', 'error');
      return;
    }

    const payload = validationResult.data;

    try {
      if (productId) {
        // Update product
        const res = await fetch('/api/admin/products', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId, ...payload }),
        });
        if (!res.ok) {
          const b = await res.json().catch(() => ({}));
          throw new Error(b.error || 'Update failed');
        }
        onSave({ id: productId, ...payload });
        showToast('Product updated successfully', 'success');
      } else {
        // Create product
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const b = await res.json().catch(() => ({}));
          throw new Error(b.error || 'Create failed');
        }
        const { id } = await res.json();
        onSave({ id, ...payload, createdAt: new Date().toISOString() });
        showToast('Product created successfully', 'success');
      }
      onClose();
    } catch (err: any) {
      showToast(err?.message || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
        
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-6 border-b border-muted/10 sticky top-0 bg-white/80 backdrop-blur-xl z-20">
          <div className="space-y-0.5">
            <h2 className="font-display text-[24px] font-bold text-ink tracking-tight">
              {productId ? 'Refine Product' : 'Create Product'}
            </h2>
            <p className="font-body text-[13px] text-muted font-bold uppercase tracking-widest">
              {productId ? 'Updating existing inventory' : 'Adding new catalog item'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface text-muted hover:text-ink hover:bg-brand-pale/50 transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-8 py-8 space-y-8">
          
          {/* Section: Basic Details */}
          <div className="space-y-6">
            <h3 className="font-display text-[14px] font-bold text-brand uppercase tracking-wider border-b border-muted/5 pb-2">Basic Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Product Name *</label>
                <input
                  required
                  value={name}
                  onChange={e => {
                    setName(e.target.value);
                    if (!productId) {
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
                    }
                  }}
                  placeholder="e.g. Premium Hydro Bottle"
                  className={`w-full h-12 px-4 rounded-xl border ${errors.name ? 'border-red-500 bg-red-50/10' : 'border-muted/20'} font-body text-[15px] font-semibold text-ink focus:border-brand outline-none transition-all`}
                />
                {errors.name && <p className="text-red-500 text-[12px] font-semibold">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">URL Slug *</label>
                <input
                  required
                  value={slug}
                  onChange={e => setSlug(e.target.value)}
                  placeholder="auto-generated-from-name"
                  className={`w-full h-12 px-4 rounded-xl border ${errors.slug ? 'border-red-500' : 'border-muted/20'} font-mono text-[13px] font-bold text-brand bg-brand-pale/10 focus:border-brand outline-none`}
                />
                {errors.slug && <p className="text-red-500 text-[12px] font-semibold">{errors.slug}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Description *</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe this product's features and benefits…"
                className={`w-full p-4 rounded-2xl border ${errors.description ? 'border-red-500 bg-red-50/10' : 'border-muted/20'} font-body text-[15px] font-medium text-ink focus:border-brand outline-none resize-none leading-relaxed`}
              />
              {errors.description && <p className="text-red-500 text-[12px] font-semibold">{errors.description}</p>}
            </div>
          </div>

          {/* Section: Classification */}
          <div className="space-y-6">
            <h3 className="font-display text-[14px] font-bold text-brand uppercase tracking-wider border-b border-muted/5 pb-2">Classification</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Brand *</label>
                <input
                  required
                  value={brand}
                  onChange={e => setBrand(e.target.value)}
                  placeholder="e.g. Samsung, Nike, Puma, Generic"
                  className={`w-full h-12 px-4 rounded-xl border ${errors.brand ? 'border-red-500' : 'border-muted/20'} font-body text-[15px] text-ink focus:border-brand outline-none`}
                />
                {errors.brand && <p className="text-red-500 text-[12px] font-semibold">{errors.brand}</p>}
              </div>

              <div className="space-y-2">
                <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Category *</label>
                <input
                  required
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  placeholder="e.g. Electronics, Clothing, Home & Kitchen"
                  className={`w-full h-12 px-4 rounded-xl border ${errors.category ? 'border-red-500' : 'border-muted/20'} font-body text-[15px] text-ink focus:border-brand outline-none`}
                />
                {errors.category && <p className="text-red-500 text-[12px] font-semibold">{errors.category}</p>}
              </div>
            </div>
          </div>

          {/* Section: Pricing & Stock */}
          <div className="space-y-6">
            <h3 className="font-display text-[14px] font-bold text-brand uppercase tracking-wider border-b border-muted/5 pb-2">Pricing & Stock</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">M.R.P (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={mrp}
                  onChange={e => setMrp(e.target.value)}
                  className={`w-full h-12 px-4 rounded-xl border ${errors.mrp ? 'border-red-500' : 'border-muted/20'} font-body text-[15px] font-bold text-ink focus:border-brand outline-none`}
                />
                <span className="block text-[12px] text-muted font-medium">Shown as strikethrough on website</span>
                {errors.mrp && <p className="text-red-500 text-[12px] font-semibold">{errors.mrp}</p>}
              </div>

              <div className="space-y-2">
                <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Selling Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  className={`w-full h-12 px-4 rounded-xl border ${errors.price ? 'border-red-500 bg-red-50/10' : 'border-muted/20'} font-body text-[15px] font-bold text-ink focus:border-brand outline-none`}
                />
                <span className="block text-[12px] text-muted font-medium">Actual price customer pays. Must be ≤ M.R.P.</span>
                {errors.price && <p className="text-red-500 text-[12px] font-semibold">{errors.price}</p>}
              </div>
            </div>

            {/* REAL-TIME DISCOUNT DISPLAY */}
            <div className="bg-surface rounded-xl p-3 flex items-center justify-between border border-muted/10">
              <span className="font-display text-[12px] font-bold text-muted uppercase tracking-wider">Calculated Savings:</span>
              <span className={`font-sans text-[13px] font-bold ${discountPercent > 0 ? 'text-[#2E7D32]' : 'text-muted'}`}>
                {discountPercent > 0 ? `Discount: ${discountPercent}% off` : 'No discount applied'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Stock Quantity *</label>
                  
                  {/* Inline indicator */}
                  <div className="flex items-center gap-1.5 font-display text-[11px] uppercase font-bold tracking-wider">
                    <span className={`w-2.5 h-2.5 rounded-full ${stockIndicator.dotColor}`} />
                    <span className={stockIndicator.textColor}>{stockIndicator.text}</span>
                  </div>
                </div>
                
                <input
                  type="number"
                  min="0"
                  required
                  value={stock}
                  onChange={e => setStock(e.target.value)}
                  className={`w-full h-12 px-4 rounded-xl border ${errors.stock ? 'border-red-500' : 'border-muted/20'} font-body text-[15px] font-bold text-ink focus:border-brand outline-none`}
                />
                <span className="block text-[12px] text-muted font-medium">Set to 0 to show as Out of Stock on website</span>
                {errors.stock && <p className="text-red-500 text-[12px] font-semibold">{errors.stock}</p>}
              </div>

              <div className="space-y-2">
                <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Display Rating *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  required
                  value={rating}
                  onChange={e => setRating(e.target.value)}
                  className={`w-full h-12 px-4 rounded-xl border ${errors.rating ? 'border-red-500' : 'border-muted/20'} font-body text-[15px] font-semibold text-ink focus:border-brand outline-none`}
                />
                <span className="block text-[12px] text-muted font-medium">Set initial star rating shown on product (0–5)</span>
                {errors.rating && <p className="text-red-500 text-[12px] font-semibold">{errors.rating}</p>}
              </div>

              <div className="space-y-2">
                <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Display Review Count *</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={reviewCount}
                  onChange={e => setReviewCount(e.target.value)}
                  className={`w-full h-12 px-4 rounded-xl border ${errors.reviewCount ? 'border-red-500' : 'border-muted/20'} font-body text-[15px] font-semibold text-ink focus:border-brand outline-none`}
                />
                <span className="block text-[12px] text-muted font-medium">Set initial review count</span>
                {errors.reviewCount && <p className="text-red-500 text-[12px] font-semibold">{errors.reviewCount}</p>}
              </div>
            </div>
          </div>

          {/* Section: Specifications & Highlights */}
          <div className="space-y-6">
            <h3 className="font-display text-[14px] font-bold text-brand uppercase tracking-wider border-b border-muted/5 pb-2">Specifications & Highlights</h3>

            {/* Specifications */}
            <div className="space-y-4">
              <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Product Specifications</label>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  value={specKey}
                  onChange={e => setSpecKey(e.target.value)}
                  placeholder="Spec Key (e.g. Material)"
                  className="flex-1 h-10 px-3 rounded-xl border border-muted/20 font-body text-[14px] text-ink focus:border-brand outline-none"
                />
                <input
                  value={specValue}
                  onChange={e => setSpecValue(e.target.value)}
                  placeholder="Spec Value (e.g. Bamboo Wood)"
                  className="flex-1 h-10 px-3 rounded-xl border border-muted/20 font-body text-[14px] text-ink focus:border-brand outline-none"
                />
                <button
                  type="button"
                  onClick={addSpecification}
                  className="px-4 h-10 bg-brand hover:bg-brand-dark text-white rounded-xl font-bold text-[13px] transition-colors shrink-0"
                >
                  Add Spec
                </button>
              </div>

              {specifications.length > 0 ? (
                <div className="rounded-xl border border-muted/10 overflow-hidden text-[13px] bg-surface">
                  {specifications.map((spec, i) => (
                    <div key={spec.key} className="flex justify-between items-center border-b border-muted/5 last:border-0 px-4 py-2 hover:bg-muted/5 transition-colors">
                      <div className="flex flex-1">
                        <span className="font-semibold text-muted w-[140px] flex-shrink-0">{spec.key}</span>
                        <span className="text-ink ml-4">{spec.value}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSpecification(i)}
                        className="text-muted hover:text-red-500 p-1.5 transition-colors"
                        title="Remove spec"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[12px] text-muted italic pl-1">No specifications added yet.</p>
              )}
            </div>

            {/* Highlights */}
            <div className="space-y-4">
              <label className="block font-display text-[12px] font-bold text-muted uppercase tracking-[0.1em]">Highlights (bullet points)</label>
              
              <div className="flex gap-2">
                <input
                  value={highlightInput}
                  onChange={e => setHighlightInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addHighlight();
                    }
                  }}
                  placeholder="Type a highlight and press Enter"
                  className="flex-1 h-10 px-3 rounded-xl border border-muted/20 font-body text-[14px] text-ink focus:border-brand outline-none"
                />
                <button
                  type="button"
                  onClick={addHighlight}
                  className="px-4 h-10 bg-brand hover:bg-brand-dark text-white rounded-xl font-bold text-[13px] transition-colors shrink-0"
                >
                  Add
                </button>
              </div>

              {highlights.length > 0 ? (
                <div className="space-y-1.5 pl-1">
                  {highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 bg-brand-pale/10 px-3 py-1.5 rounded-lg border border-brand/5">
                      <span className="text-[#2E7D32]">&bull;</span>
                      <span className="font-body text-[13px] text-ink flex-1">{h}</span>
                      <button
                        type="button"
                        onClick={() => setHighlights(prev => prev.filter((_, idx) => idx !== i))}
                        className="text-muted hover:text-red-500 p-1 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[12px] text-muted italic pl-1">No highlights added yet.</p>
              )}
            </div>
          </div>

          {/* Section: Media Assets */}
          <div className="space-y-6">
            <h3 className="font-display text-[14px] font-bold text-brand uppercase tracking-wider border-b border-muted/5 pb-2">Media Assets</h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-surface text-ink hover:text-brand hover:bg-brand-pale/20 border border-muted/10 rounded-xl font-body text-[13px] font-bold transition-all disabled:opacity-50"
                >
                  {uploadingImage ? (
                    <Loader2 className="w-4 h-4 animate-spin text-brand" />
                  ) : (
                    <ImagePlus className="w-4 h-4 text-brand" />
                  )}
                  Upload Image Asset
                </button>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              {images.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {images.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-2xl overflow-hidden border border-muted/10 bg-surface group shadow-sm">
                      <img
                        src={url}
                        alt={`Product Asset ${i + 1}`}
                        className="object-cover w-full h-full"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-lg bg-white/95 text-muted hover:text-red-600 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove image"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="absolute bottom-0 inset-x-0 bg-ink/70 text-white font-display text-[9px] uppercase tracking-wider text-center py-1 font-bold">
                        Asset #{i + 1} {i === 0 && '· Primary'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border border-dashed border-muted/20 rounded-2xl p-8 text-center bg-surface/30">
                  <Upload className="w-8 h-8 text-muted/30 mx-auto mb-2" />
                  <p className="font-body text-[13px] text-muted">No media assets uploaded yet</p>
                  <p className="font-body text-[11px] text-muted/70 mt-1">Upload at least one primary product image</p>
                </div>
              )}
            </div>
          </div>

          {/* Section: Status Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 bg-brand-pale/10 rounded-3xl border border-brand/5">
            <div className="flex flex-col gap-4">
              <label className="flex items-center gap-4 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={isVisible}
                    onChange={e => setIsVisible(e.target.checked)}
                  />
                  <div className="w-12 h-6 bg-muted/40 rounded-full transition-colors peer-checked:bg-emerald-500" />
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all peer-checked:left-7" />
                </div>
                <div className="space-y-0.5">
                  <span className="block font-display text-[15px] font-bold text-ink leading-none">Publish to Store</span>
                  <span className="block font-body text-[12px] text-muted font-medium">Make this product live for all customers</span>
                </div>
              </label>

              <label className="flex items-center gap-4 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={isFeatured}
                    onChange={e => setIsFeatured(e.target.checked)}
                  />
                  <div className="w-12 h-6 bg-muted/40 rounded-full transition-colors peer-checked:bg-emerald-500" />
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all peer-checked:left-7" />
                </div>
                <div className="space-y-0.5">
                  <span className="block font-display text-[15px] font-bold text-ink leading-none">Featured Product</span>
                  <span className="block font-body text-[12px] text-muted font-medium">Highlight this product in featured sections</span>
                </div>
              </label>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 font-display text-[14px] font-bold text-muted hover:text-ink transition-all"
              >
                Discard Changes
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-10 py-3 bg-brand text-white font-display text-[14px] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-brand-dark transition-all shadow-xl shadow-brand/20 active:scale-95 disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : productId ? (
                  'Update Inventory'
                ) : (
                  'Add to Collection'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

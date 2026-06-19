'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Plus, Eye, EyeOff, Edit2, Trash2, Package, Loader2,
} from 'lucide-react';
import { useToastStore } from '@/store/toastStore';
import ProductModal from '@/components/admin/ProductModal';

interface ProductsClientProps {
  initialProducts: any[];
}

export default function ProductsClient({ initialProducts }: ProductsClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<any | null>(null);
  const showToast = useToastStore(s => s.showToast);

  const openCreate = () => {
    setEditingId(null);
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = (p: any) => {
    setEditingId(p.id);
    setEditingProduct(p);
    setModalOpen(true);
  };

  // ── Visibility toggle ────────────────────────────────────────────────────
  const toggleVisibility = async (p: any) => {
    setTogglingId(p.id);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: p.id, isVisible: !p.isVisible }),
      });
      if (!res.ok) throw new Error();
      setProducts(prev => prev.map(x => x.id === p.id ? { ...x, isVisible: !x.isVisible } : x));
      showToast(p.isVisible ? 'Product hidden from website' : 'Product is now live', 'success');
    } catch {
      showToast('Failed to toggle visibility', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────────
  const executeDelete = async () => {
    if (!productToDelete) return;
    const id = productToDelete.id;
    setDeletingId(id);
    setProductToDelete(null); // Close the modal immediately
    try {
      const res = await fetch(`/api/admin/products?productId=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Network error deleting product');
      }
      setProducts(prev => prev.filter(p => p.id !== id));
      showToast('Product deleted', 'success');
    } catch (err: any) {
      console.error(err);
      showToast(err?.message || 'Failed to delete product', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 font-sans">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-2">
        <div className="space-y-1">
          <h2 className="font-display text-[32px] font-bold text-ink tracking-tight">Product Inventory</h2>
          <p className="font-body text-[15px] text-muted font-medium">{products.length} registered product{products.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2.5 px-6 py-3 bg-brand text-white rounded-xl font-body text-[14px] font-bold hover:bg-brand-dark transition-all shadow-lg shadow-brand/20 active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" /> Add New Product
        </button>
      </div>

      {/* ── Product Cards Grid ── */}
      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {products.map(p => {
            const hasDiscount = p.mrp > p.price;
            const discountPercent = hasDiscount ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
            const stockQty = p.stock ?? 0;

            return (
              <div key={p.id} className="bg-white border border-muted/10 rounded-2xl overflow-hidden shadow-sm group hover:shadow-xl hover:border-brand/20 transition-all duration-300 flex flex-col justify-between">
                
                <div>
                  {/* Image area */}
                  <div className="relative aspect-square bg-surface flex items-center justify-center overflow-hidden">
                    {p.images?.length > 0 ? (
                      <Image
                        src={p.images[0]}
                        alt={p.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <Package className="text-muted/20 w-12 h-12" />
                    )}
                    
                    {/* Status Badges */}
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                      {!p.isVisible && (
                        <span className="bg-ink/80 backdrop-blur-md text-white px-3 py-1 rounded-lg font-display text-[10px] uppercase font-bold tracking-widest shadow-lg">Hidden</span>
                      )}
                      {p.isFeatured && (
                        <span className="bg-brand/90 backdrop-blur-md text-white px-3 py-1 rounded-lg font-display text-[10px] uppercase font-bold tracking-widest shadow-lg">Featured</span>
                      )}
                    </div>

                    {/* Hover actions */}
                    <div className="absolute inset-0 bg-brand/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button onClick={() => openEdit(p)} className="p-3 bg-white rounded-xl text-ink hover:text-brand transition-all shadow-xl hover:-translate-y-1" title="Edit">
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button onClick={() => toggleVisibility(p)} disabled={togglingId === p.id} className="p-3 bg-white rounded-xl text-ink hover:text-brand transition-all shadow-xl hover:-translate-y-1 disabled:opacity-50" title={p.isVisible ? 'Hide' : 'Show'}>
                        {togglingId === p.id ? <Loader2 className="w-5 h-5 animate-spin" /> : p.isVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                      <button onClick={() => setProductToDelete(p)} disabled={deletingId === p.id} className="p-3 bg-white rounded-xl text-ink hover:text-red-500 transition-all shadow-xl hover:-translate-y-1 disabled:opacity-50" title="Delete">
                        {deletingId === p.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4 space-y-2.5">
                    <div className="space-y-0.5">
                      <p className="font-display text-[10px] uppercase tracking-widest text-muted font-bold">{p.brand || 'Generic'}</p>
                      <h3 className="font-display text-[15px] font-bold text-ink leading-snug tracking-tight line-clamp-2" title={p.name}>{p.name}</h3>
                    </div>
                    
                    {/* Price & Savings Display */}
                    <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
                      <span className="font-display text-[16px] font-extrabold text-ink">₹{(p.price ?? 0).toLocaleString('en-IN')}</span>
                      {hasDiscount && (
                        <>
                          <span className="font-display text-[12px] text-muted line-through">₹{(p.mrp).toLocaleString('en-IN')}</span>
                          <span className="font-display text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                            {discountPercent}% off
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer status row */}
                <div className="px-4 py-3 border-t border-muted/5 flex justify-between items-center bg-brand-pale/5 group-hover:bg-brand-pale/10 transition-colors gap-2">
                  <div className="flex flex-wrap gap-2">
                    <span className="bg-surface text-muted px-2.5 py-1 rounded-lg font-display text-[10px] uppercase font-bold tracking-wider border border-muted/5">
                      {p.category || 'General'}
                    </span>
                    
                    {/* Custom stock indicator */}
                    {(() => {
                      if (stockQty > 10) {
                        return (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg font-display text-[10px] uppercase font-bold tracking-wider border border-emerald-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            In Stock ({stockQty})
                          </span>
                        );
                      } else if (stockQty >= 1) {
                        return (
                          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-lg font-display text-[10px] uppercase font-bold tracking-wider border border-amber-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Low Stock ({stockQty})
                          </span>
                        );
                      } else {
                        return (
                          <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 px-2 py-1 rounded-lg font-display text-[10px] uppercase font-bold tracking-wider border border-red-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            Out of Stock
                          </span>
                        );
                      }
                    })()}
                  </div>
                  
                  <div className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest ${p.isVisible ? 'text-emerald-600' : 'text-muted'}`}>
                    <div className={`w-2 h-2 rounded-full ${p.isVisible ? 'bg-emerald-600 animate-pulse' : 'bg-muted'}`} />
                    {p.isVisible ? 'Active' : 'Draft'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-24 text-center bg-white border border-2 border-dashed border-muted/20 rounded-3xl">
          <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mx-auto mb-6">
            <Package className="text-muted/30 w-10 h-10" />
          </div>
          <h3 className="font-display text-[24px] font-bold text-ink mb-2">Inventory is empty</h3>
          <p className="font-body text-muted mb-8 text-[15px] max-w-sm mx-auto">Start by adding your first product to showcase it on the website.</p>
          <button onClick={openCreate} className="inline-flex items-center gap-2.5 px-8 py-3 bg-brand text-white rounded-xl font-body text-[14px] font-bold hover:bg-brand-dark transition-all shadow-lg active:scale-95">
            <Plus className="w-5 h-5" /> Add First Product
          </button>
        </div>
      )}

      {/* ── Product Modal (Create/Edit) ── */}
      <ProductModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        productId={editingId}
        productData={editingProduct}
        onSave={(savedProduct) => {
          if (editingId) {
            setProducts(prev => prev.map(p => p.id === editingId ? { ...p, ...savedProduct } : p));
          } else {
            setProducts(prev => [savedProduct, ...prev]);
          }
        }}
      />

      {/* ── Confirm Delete ── */}
      {productToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-ink/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-red-100 bg-red-50/50">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-4">
                <Trash2 className="w-6 h-6" />
              </div>
              <h2 className="font-display text-[22px] font-bold text-red-900 leading-tight">
                Remove Product?
              </h2>
            </div>
            <div className="px-8 py-8 space-y-6">
              <p className="font-body text-ink leading-relaxed font-medium">
                Are you sure you want to permanently delete <strong>{productToDelete.name}</strong> from your collection? This action is irreversible.
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setProductToDelete(null)}
                  className="flex-1 py-3.5 rounded-xl font-display text-[14px] font-bold text-muted hover:bg-surface transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={executeDelete}
                  className="flex-1 py-3.5 bg-red-600 text-white rounded-xl font-display text-[14px] font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-200 active:scale-95"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

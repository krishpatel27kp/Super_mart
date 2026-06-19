'use client';

import { useState, useEffect } from 'react';
import { Plus, MapPin } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';
import AddressCard, { Address } from '@/components/account/AddressCard';
import AddressModal from '@/components/account/AddressModal';

export default function MyAddressesPage() {
  const showToast = useToastStore((s) => s.showToast);

  // States
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/account/addresses');
      if (res.ok) {
        const data = await res.json();
        setAddresses(Array.isArray(data) ? data : []);
      } else {
        showToast('Failed to load addresses', 'error');
      }
    } catch (err) {
      console.error('[AddressesPage] Load failed:', err);
      showToast('Error loading addresses. Please check your connection.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this address? This cannot be undone.');
    if (!confirmed) return;

    setDeletingId(id);
    try {
      const res = await fetch(`/api/account/addresses?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast('Address deleted', 'success');
        await fetchAddresses();
      } else {
        showToast('Failed to delete address', 'error');
      }
    } catch (err) {
      console.error('[AddressesPage] Delete failed:', err);
      showToast('Error deleting address', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      const res = await fetch('/api/account/addresses', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addressId: id, setAsDefault: true }),
      });
      if (res.ok) {
        showToast('Default address updated', 'success');
        await fetchAddresses();
      } else {
        showToast('Failed to set default address', 'error');
      }
    } catch (err) {
      console.error('[AddressesPage] Set default failed:', err);
      showToast('Error setting default address', 'error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* PAGE HEADING ROW */}
      <div className="flex justify-between items-center pb-2">
        <h1 className="font-display text-[22px] font-extrabold text-[#1A1A1A]">
          Saved Addresses
        </h1>
        <button
          onClick={() => {
            setEditingAddress(null);
            setShowModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-display text-[13px] font-bold transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      </div>

      {/* LOADING STATE */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(3)].map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#EEEEEE] rounded-xl p-5 h-[160px] animate-pulse flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex gap-2">
                  <div className="h-6 bg-gray-200 rounded w-20" />
                  <div className="h-6 bg-gray-200 rounded w-16" />
                </div>
                <div className="h-4 bg-gray-200 rounded w-32" />
                <div className="h-4 bg-gray-200 rounded w-52" />
              </div>
              <div className="h-4 bg-gray-200 rounded w-28 mt-2" />
            </div>
          ))}
        </div>
      ) : addresses.length === 0 ? (
        /* EMPTY STATE */
        <div className="bg-white border border-[#EEEEEE] rounded-xl p-12 text-center space-y-4 shadow-sm max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center mx-auto text-[#78786C] text-[40px]">
            📍
          </div>
          <div>
            <h3 className="font-display text-[20px] font-bold text-[#1A1A1A]">
              No saved addresses
            </h3>
            <p className="font-sans text-[14px] text-[#78786C] mt-2">
              Add an address to checkout faster next time.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingAddress(null);
              setShowModal(true);
            }}
            className="px-6 py-2.5 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-display text-[13px] font-bold transition-colors shadow-sm inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Your First Address
          </button>
        </div>
      ) : (
        /* ADDRESS GRID */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <AddressCard
              key={addr.id}
              address={addr}
              onEdit={() => {
                setEditingAddress(addr);
                setShowModal(true);
              }}
              onDelete={() => handleDelete(addr.id)}
              onSetDefault={() => handleSetDefault(addr.id)}
            />
          ))}
        </div>
      )}

      {/* Address modal wrapper */}
      <AddressModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingAddress(null);
        }}
        editingAddress={editingAddress}
        onSaved={fetchAddresses}
      />

    </div>
  );
}

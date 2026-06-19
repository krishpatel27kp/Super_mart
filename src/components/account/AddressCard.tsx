'use client';

import { Edit3, Trash2 } from 'lucide-react';

export type Address = {
  id: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  type: 'home' | 'work' | 'other';
  isDefault?: boolean;
};

interface AddressCardProps {
  address: Address;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
}

export default function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}: AddressCardProps) {
  // Badges styling configuration
  const typeBadges: Record<string, { bg: string; text: string; label: string }> = {
    home: { bg: 'bg-[#E3F2FD]', text: 'text-[#1565C0]', label: '🏠 HOME' },
    work: { bg: 'bg-[#E8F5E9]', text: 'text-[#2E7D32]', label: '🏢 WORK' },
    other: { bg: 'bg-[#F5F5F5]', text: 'text-[#616161]', label: '📍 OTHER' },
  };

  const badge = typeBadges[address.type] || typeBadges.other;

  return (
    <div
      className={`rounded-xl p-5 shadow-sm space-y-3 transition-all flex flex-col justify-between ${
        address.isDefault
          ? 'border-2 border-[#2E7D32] bg-[#F1F8F1]'
          : 'border border-[#EEEEEE] bg-white hover:border-[#CCCCCC]'
      }`}
    >
      {/* TOP ROW: Type Badges & Actions */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`font-mono text-[10px] font-bold rounded px-2.5 py-1 uppercase tracking-wider ${badge.bg} ${badge.text}`}
          >
            {badge.label}
          </span>
          {address.isDefault && (
            <span className="font-mono text-[10px] font-bold bg-[#2E7D32] text-white rounded px-2.5 py-1 uppercase tracking-wider">
              DEFAULT
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#78786C] hover:bg-gray-100 hover:text-black transition-colors"
            title="Edit address"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#78786C] hover:bg-[#FCEBEB] hover:text-[#C62828] transition-colors"
            title="Delete address"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* CONTENT ROW */}
      <div className="space-y-1">
        <p className="font-sans text-[14px] font-semibold text-[#1A1A1A]">
          {address.name}
        </p>
        <p className="font-sans text-[13px] text-[#78786C] leading-relaxed">
          {address.addressLine1}
          {address.addressLine2 && <span className="block">{address.addressLine2}</span>}
          <span className="block">
            {address.city}, {address.state} — {address.pincode}
          </span>
        </p>
        <p className="font-sans text-[13px] text-[#78786C] mt-1">
          Phone: {address.phone}
        </p>
      </div>

      {/* DEFAULT TRIGGER */}
      {!address.isDefault && (
        <div className="pt-2 border-t border-[#F5F5F5] mt-2">
          <button
            onClick={onSetDefault}
            className="font-sans text-[12px] font-semibold text-[#2E7D32] hover:underline"
          >
            Use as default
          </button>
        </div>
      )}
    </div>
  );
}

import { StatusType } from '@/components/ui/StatusBar';

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  received:               { bg: 'bg-[#FAEEDA]', text: 'text-[#854F0B]' },
  confirmed:              { bg: 'bg-[#E6F1FB]', text: 'text-[#185FA5]' },
  in_production:          { bg: 'bg-[#EEEDFE]', text: 'text-[#534AB7]' },
  shipped:                { bg: 'bg-[#E1F5EE]', text: 'text-[#0F6E56]' },
  delivered:              { bg: 'bg-[#EAF3DE]', text: 'text-[#3B6D11]' },
  cancelled:              { bg: 'bg-[#FCEBEB]', text: 'text-[#A32D2D]' },
  cancellation_requested: { bg: 'bg-[#FFF3E0]', text: 'text-[#E65100]' },
};

interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.received;
  const label = status.replace(/_/g, ' ');

  return (
    <span
      className={`inline-block font-body text-[12px] font-bold capitalize rounded-full px-3 py-[2px] ${style.bg} ${style.text} border border-black/5 whitespace-nowrap`}
    >
      {label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const normalized = (status || '').toLowerCase();
  let bg = 'bg-[#FFF3E0]';
  let text = 'text-[#E65100]';
  let label = '⏳ Pending';

  if (normalized === 'paid') {
    bg = 'bg-[#E8F5E9]';
    text = 'text-[#1B5E20]';
    label = '✓ Paid';
  } else if (normalized === 'failed') {
    bg = 'bg-[#FCEBEB]';
    text = 'text-[#C62828]';
    label = '✗ Failed';
  }

  return (
    <span
      className={`inline-block font-mono text-[11px] font-semibold px-[10px] py-[3px] rounded-[20px] ${bg} ${text} border border-black/5 whitespace-nowrap`}
    >
      {label}
    </span>
  );
}

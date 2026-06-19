// ────────────────────────────────────────────────────────────────────────────────
// RAZORPAY CLIENT HELPER — Browser only
// Loads the Razorpay checkout.js script and opens the payment modal.
// ────────────────────────────────────────────────────────────────────────────────

// Declare Razorpay on window so TypeScript doesn't complain
declare global {
  interface Window {
    Razorpay: any;
  }
}

/**
 * Dynamically loads the Razorpay checkout.js script.
 * Must be called before opening the checkout modal.
 * Returns true if loaded successfully, false on error.
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    // Skip on server-side rendering
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }
    // Already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('[Razorpay] Failed to load checkout script');
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

/**
 * Opens the Razorpay checkout modal.
 * Call AFTER loadRazorpayScript() returns true.
 */
export function openRazorpayCheckout(config: {
  razorpayOrderId: string;
  amount: number; // in paise
  userName: string;
  userEmail: string;
  userPhone: string; // 10-digit mobile
  onSuccess: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  onDismiss: () => void;
}): void {
  const rzp = new window.Razorpay({
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    amount: config.amount,
    currency: 'INR',
    name: 'Super Mart',
    description: 'Order Payment',
    order_id: config.razorpayOrderId,
    prefill: {
      name: config.userName,
      email: config.userEmail,
      contact: config.userPhone,
    },
    theme: {
      color: '#2E7D32', // brand green
    },
    handler: config.onSuccess,
    modal: {
      ondismiss: config.onDismiss,
      backdropclose: false, // prevent accidental close on backdrop click
      escape: false, // prevent Escape key from closing
    },
  });
  rzp.open();
}

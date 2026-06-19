# Super Mart 🛒

Super Mart is a modern, high-performance, full-featured e-commerce platform built with Next.js 14. 

Originally conceived as a single-product bulk store, the platform has been completely modernized into a robust multi-item e-commerce solution with user accounts, a comprehensive admin dashboard, payment gateways, and automated email notifications.

## Features
- **Multi-Item Shopping Cart**: Browse products, manage quantities, and seamlessly check out multiple items.
- **Customer Accounts**: Secure user authentication, saved delivery addresses, and comprehensive order history tracking.
- **Admin Dashboard**: Powerful backend interface to manage products, process orders, and handle cancellation requests via an interactive in-page modal.
- **Payments**: Fully integrated with **Razorpay** for secure and seamless checkout experiences.
- **Automated Emails**: Uses **Resend** to automatically notify customers and admins of new orders, cancellations, and status updates.

## Tech Stack
- **Framework**: Next.js 14 (App Router), React
- **Styling**: Tailwind CSS, Framer Motion
- **Backend & Database**: Firebase (Firestore, Authentication, Storage, Admin SDK)
- **Forms & Validation**: React Hook Form, Zod
- **Payments**: Razorpay
- **Emails**: Resend

## Setup Instructions

1. Clone the repository and navigate into the project directory
2. Run `pnpm install`
3. Set up environment variables locally in a `.env.local` file:
```env
# Firebase Client
NEXT_PUBLIC_FIREBASE_API_KEY=""
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=""
NEXT_PUBLIC_FIREBASE_PROJECT_ID=""
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=""
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=""
NEXT_PUBLIC_FIREBASE_APP_ID=""

# Firebase Admin
FIREBASE_PROJECT_ID=""
FIREBASE_CLIENT_EMAIL=""
FIREBASE_PRIVATE_KEY=""

# Payment Gateway
NEXT_PUBLIC_RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""

# Email Notifications
RESEND_API_KEY="re_..."
FROM_EMAIL="orders@yourdomain.com"
ADMIN_EMAIL="admin@yourdomain.com"
```
4. Run the development server with `pnpm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

## Design Guidelines
- **Typography**: 
  - *Nunito Sans* (Clean, readable body and UI text)
  - *Inter* (Sleek, modern secondary font)
- **Aesthetics**: Premium, modern, grid-based layouts with subtle hover states, smooth Framer Motion page transitions, and responsive design.

import type { Metadata } from 'next';
import { fraunces, nunito, jetbrainsMono } from '@/styles/fonts';
import './globals.css';
import Preloader from '@/components/ui/Preloader';
import AuthProvider from '@/components/providers/AuthProvider';
import CartDrawer from '@/components/cart/CartDrawer';
import ToastContainer from '@/components/ui/Toast';

export const metadata: Metadata = {
  title: 'Super Mart | Your One-Stop Online Store',
  description: 'Shop the best deals on electronics, fashion, home essentials, and more at Super Mart.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${nunito.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased text-body bg-surface min-h-screen relative">
        <AuthProvider>
          <Preloader />
          {children}
          <CartDrawer />
          <ToastContainer />
        </AuthProvider>
      </body>
    </html>
  );
}

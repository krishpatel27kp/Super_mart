import { Metadata } from 'next';
import HeroSection from '@/components/sections/HeroSection';
import HowItWorks from '@/components/sections/HowItWorks';
import FeaturedProducts from '@/components/sections/FeaturedProducts';
import WhySuperMart from '@/components/sections/WhySuperMart';
import { getAllProducts } from '@/lib/firestore';
import { unstable_cache } from 'next/cache';

const getCachedProducts = unstable_cache(
  async () => getAllProducts(),
  ['products-list'],
  { revalidate: 300 }
);

export const metadata: Metadata = {
  title: "Super Mart — Your One-Stop Online Store",
  description: "Shop the best deals on electronics, fashion, home essentials, and more at Super Mart.",
};

export default async function Home() {
  const products = await getCachedProducts();

  const featuredOnHome = products.filter(p => p.isVisible).slice(0, 3);

  return (
    <>
      <HeroSection />
      <HowItWorks />
      {featuredOnHome.length > 0 && <FeaturedProducts products={featuredOnHome} />}
      <WhySuperMart />
    </>
  );
}

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import PageWrapper from '@/components/layout/PageWrapper';
import { getSiteSettings } from '@/lib/firestore';
import { unstable_cache } from 'next/cache';

const getCachedSettings = unstable_cache(
  async () => getSiteSettings(),
  ['site-settings'],
  { revalidate: 600 }
);

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let settings: any;
  try {
    settings = await getCachedSettings();
  } catch (error) {
    settings = {
      phone: '',
      contactEmail: '',
      location: '',
      minOrderQtyGlobal: 100,
    };
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar settings={settings} />
      <PageWrapper>
        {children}
      </PageWrapper>
      <Footer settings={settings} />
    </div>
  );
}

import HeroBanner from '@/components/home/HeroBanner';
import CategoryStrip from '@/components/home/CategoryStrip';
import BestsellersSection from '@/components/home/BestsellersSection';
import PromoBanners from '@/components/home/PromoBanners';
import TrustIndicators from '@/components/home/TrustIndicators';
import { getBestsellerProducts, getCategories } from '@/services/server/catalog.repository';

export const revalidate = 300;

export default async function HomePage() {
  const [categories, bestsellers] = await Promise.all([
    getCategories(),
    getBestsellerProducts(),
  ]);

  return (
    <>
      <HeroBanner />
      <CategoryStrip categories={categories} />
      <BestsellersSection products={bestsellers} />
      <PromoBanners />
      <TrustIndicators />
    </>
  );
}

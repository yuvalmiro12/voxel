import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeroV2 } from '@/components/landing/HeroV2';
import { HeroMarquee } from '@/components/landing/HeroMarquee';
import { BeforeAfterSlider } from '@/components/landing/BeforeAfterSlider';
import { BentoFeatures } from '@/components/landing/BentoFeatures';
import { StatsCounter } from '@/components/landing/StatsCounter';
import { GallerySection } from '@/components/landing/GallerySection';
import { PricingTeaser } from '@/components/landing/PricingTeaser';
import { FAQSection } from '@/components/landing/FAQSection';
import { CTABand } from '@/components/landing/CTABand';

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroV2 />
        <HeroMarquee />
        <BeforeAfterSlider />
        <BentoFeatures />
        <StatsCounter />
        <GallerySection />
        <PricingTeaser />
        <FAQSection />
        <CTABand />
      </main>
      <Footer />
    </>
  );
}

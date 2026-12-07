import { BackgroundMusic } from '../components/BackgroundMusic';
import { EventInfoSection } from '../components/EventInfoSection';
import { Footer } from '../components/Footer';
import { GallerySection } from '../components/GallerySection';
import { GiftsSection } from '../components/GiftsSection';
import { HeroSection } from '../components/HeroSection';
import { RsvpSection } from '../components/RsvpSection';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <main>
        <EventInfoSection />
        <GiftsSection />
        <GallerySection />
        <RsvpSection />
      </main>
      <Footer />
      <BackgroundMusic />
    </>
  );
}


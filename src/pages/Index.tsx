import Navbar from '@/components/landing/Navbar';
import HeroBanner from '@/components/landing/HeroBanner';
import AboutSection from '@/components/landing/AboutSection';
import ServicesSection from '@/components/landing/ServicesSection';
import CollaboratorsSection from '@/components/landing/CollaboratorsSection';
import BookingSection from '@/components/landing/BookingSection';
import LocationSection from '@/components/landing/LocationSection';
import Footer from '@/components/landing/Footer';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroBanner />
      <AboutSection />
      <ServicesSection />
      <CollaboratorsSection />
      <BookingSection />
      <LocationSection />
      <Footer />
    </div>
  );
};

export default Index;

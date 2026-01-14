import Navbar from '@/components/landing/Navbar';
import HeroBanner from '@/components/landing/HeroBanner';
import AboutSection from '@/components/landing/AboutSection';
import ServicesSection from '@/components/landing/ServicesSection';
import CollaboratorsSection from '@/components/landing/CollaboratorsSection';
import BookingSection from '@/components/landing/BookingSection';
import LocationSection from '@/components/landing/LocationSection';
import Footer from '@/components/landing/Footer';
import SEOHead from '@/components/seo/SEOHead';
import LocalBusinessSchema from '@/components/seo/LocalBusinessSchema';
import WebsiteSchema from '@/components/seo/WebsiteSchema';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';
import { useSEOData } from '@/hooks/useSEOData';

const Index = () => {
  const seoData = useSEOData();
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Meta Tags */}
      <SEOHead
        title={seoData.settings.name}
        description={seoData.settings.description}
        image={seoData.settings.logo}
        address={seoData.location}
        phone={seoData.settings.phone}
        type="local_business"
      />

      {/* Structured Data */}
      <WebsiteSchema
        name={seoData.settings.name}
        description={seoData.settings.description}
      />

      <LocalBusinessSchema
        name={seoData.settings.name}
        description={seoData.settings.description}
        image={seoData.settings.logo}
        phone={seoData.settings.phone}
        email={seoData.settings.email}
        address={seoData.location}
        geo={
          seoData.location.latitude && seoData.location.longitude
            ? {
                latitude: seoData.location.latitude,
                longitude: seoData.location.longitude,
              }
            : undefined
        }
        openingHours={seoData.openingHours}
        services={seoData.services}
      />

      <BreadcrumbSchema
        items={[
          { name: 'Início', url: baseUrl },
          { name: 'Serviços', url: `${baseUrl}/#servicos` },
          { name: 'Agendamento', url: `${baseUrl}/#agendamento` },
        ]}
      />

      {/* Page Content */}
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

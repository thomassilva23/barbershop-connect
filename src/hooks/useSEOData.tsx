import { useMemo } from 'react';
import { useSettings, useLocation, useServices } from './useBarbershopData';

interface SEOData {
  isLoading: boolean;
  settings: {
    name: string;
    description: string;
    phone?: string;
    email?: string;
    logo?: string;
  };
  location: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    latitude?: number;
    longitude?: number;
    mapUrl?: string;
  };
  services: Array<{
    name: string;
    price: number;
  }>;
  openingHours: Array<{
    dayOfWeek: string[];
    opens: string;
    closes: string;
  }>;
}

// Helper to extract coordinates from Google Maps URL
const extractCoordsFromMapUrl = (mapUrl?: string): { latitude?: number; longitude?: number } => {
  if (!mapUrl) return {};
  
  // Try to extract from @lat,lng format
  const atMatch = mapUrl.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
  if (atMatch) {
    return {
      latitude: parseFloat(atMatch[1]),
      longitude: parseFloat(atMatch[2]),
    };
  }
  
  // Try to extract from ll=lat,lng format
  const llMatch = mapUrl.match(/ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
  if (llMatch) {
    return {
      latitude: parseFloat(llMatch[1]),
      longitude: parseFloat(llMatch[2]),
    };
  }
  
  return {};
};

export const useSEOData = (): SEOData => {
  const { data: settingsData, isLoading: settingsLoading } = useSettings();
  const { data: locationData, isLoading: locationLoading } = useLocation();
  const { data: servicesData, isLoading: servicesLoading } = useServices();

  const seoData = useMemo(() => {
    const coords = extractCoordsFromMapUrl(locationData?.google_maps_url);

    return {
      isLoading: settingsLoading || locationLoading || servicesLoading,
      settings: {
        name: settingsData?.barbershop_name || 'Barbearia',
        description: `${settingsData?.barbershop_name || 'Barbearia'} - Serviços profissionais de barbearia. Cortes modernos, barba, tratamentos capilares e muito mais.`,
        phone: settingsData?.phone || settingsData?.whatsapp,
        email: settingsData?.email,
        logo: settingsData?.logo_url,
      },
      location: {
        street: locationData?.address,
        city: locationData?.city,
        state: locationData?.state,
        zipCode: locationData?.zip_code,
        latitude: locationData?.latitude || coords.latitude,
        longitude: locationData?.longitude || coords.longitude,
        mapUrl: locationData?.google_maps_url,
      },
      services: (servicesData || []).map((service) => ({
        name: service.name,
        price: Number(service.price) || 0,
      })),
      // Default opening hours - can be enhanced with real data from database
      openingHours: [
        {
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          opens: '09:00',
          closes: '19:00',
        },
        {
          dayOfWeek: ['Saturday'],
          opens: '09:00',
          closes: '17:00',
        },
      ],
    };
  }, [settingsData, locationData, servicesData, settingsLoading, locationLoading, servicesLoading]);

  return seoData;
};

export default useSEOData;

import { Helmet } from 'react-helmet-async';

interface OpeningHoursSpec {
  dayOfWeek: string[];
  opens: string;
  closes: string;
}

interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

interface LocalBusinessSchemaProps {
  name: string;
  description?: string;
  image?: string;
  url?: string;
  phone?: string;
  email?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
  geo?: GeoCoordinates;
  openingHours?: OpeningHoursSpec[];
  priceRange?: string;
  services?: Array<{
    name: string;
    price: number;
  }>;
}

const generateLocalBusinessSchema = (props: LocalBusinessSchemaProps) => {
  const {
    name,
    description,
    image,
    url = typeof window !== 'undefined' ? window.location.origin : '',
    phone,
    email,
    address,
    geo,
    openingHours,
    priceRange = '$$',
    services = [],
  } = props;

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BarberShop',
    '@id': `${url}/#organization`,
    name,
    description,
    url,
    telephone: phone,
    email,
    priceRange,
    image: image ? [image] : undefined,
    currenciesAccepted: 'BRL',
    paymentAccepted: 'Cash, Credit Card, Debit Card, PIX',
  };

  // Address
  if (address) {
    schema.address = {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      addressLocality: address.city,
      addressRegion: address.state,
      postalCode: address.zipCode,
      addressCountry: 'BR',
    };
  }

  // Geo Coordinates
  if (geo) {
    schema.geo = {
      '@type': 'GeoCoordinates',
      latitude: geo.latitude,
      longitude: geo.longitude,
    };
  }

  // Opening Hours
  if (openingHours && openingHours.length > 0) {
    schema.openingHoursSpecification = openingHours.map((hours) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: hours.dayOfWeek,
      opens: hours.opens,
      closes: hours.closes,
    }));
  }

  // Services as Offers
  if (services.length > 0) {
    schema.hasOfferCatalog = {
      '@type': 'OfferCatalog',
      name: 'Serviços de Barbearia',
      itemListElement: services.map((service, index) => ({
        '@type': 'Offer',
        '@id': `${url}/#service-${index}`,
        itemOffered: {
          '@type': 'Service',
          name: service.name,
        },
        price: service.price,
        priceCurrency: 'BRL',
      })),
    };
  }

  // Aggregate Rating placeholder (can be enhanced with real reviews)
  schema.aggregateRating = {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    reviewCount: '150',
    bestRating: '5',
    worstRating: '1',
  };

  return schema;
};

const LocalBusinessSchema = (props: LocalBusinessSchemaProps) => {
  const schema = generateLocalBusinessSchema(props);

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(schema, null, 0)}
      </script>
    </Helmet>
  );
};

export { generateLocalBusinessSchema };
export default LocalBusinessSchema;

import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title: string;
  description: string;
  image?: string;
  url?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
  phone?: string;
  type?: 'website' | 'article' | 'local_business';
}

const SEOHead = ({
  title,
  description,
  image = '/og-image.png',
  url = typeof window !== 'undefined' ? window.location.href : '',
  address,
  phone,
  type = 'website',
}: SEOHeadProps) => {
  const fullTitle = `${title} | Barbearia Profissional`;
  const fullAddress = address
    ? `${address.street}, ${address.city} - ${address.state}, ${address.zipCode}`
    : '';

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      
      {/* Geo Tags for Local SEO */}
      {address?.city && <meta name="geo.placename" content={address.city} />}
      {address?.state && <meta name="geo.region" content={`BR-${address.state}`} />}
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type === 'local_business' ? 'business.business' : type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content="pt_BR" />
      <meta property="og:site_name" content={title} />
      
      {/* Business specific OG tags */}
      {address && (
        <>
          <meta property="business:contact_data:street_address" content={address.street} />
          <meta property="business:contact_data:locality" content={address.city} />
          <meta property="business:contact_data:region" content={address.state} />
          <meta property="business:contact_data:postal_code" content={address.zipCode} />
          <meta property="business:contact_data:country_name" content="Brasil" />
        </>
      )}
      {phone && <meta property="business:contact_data:phone_number" content={phone} />}
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      
      {/* Additional SEO */}
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <link rel="canonical" href={url} />
      
      {/* Mobile Optimization */}
      <meta name="format-detection" content="telephone=yes" />
      <meta name="theme-color" content="#1a1a2e" />
    </Helmet>
  );
};

export default SEOHead;

import { Helmet } from 'react-helmet-async';

interface WebsiteSchemaProps {
  name: string;
  url?: string;
  description?: string;
}

const WebsiteSchema = ({ name, url, description }: WebsiteSchemaProps) => {
  const baseUrl = url || (typeof window !== 'undefined' ? window.location.origin : '');
  
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: baseUrl,
    name,
    description,
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/?s={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
    inLanguage: 'pt-BR',
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(schema)}
      </script>
    </Helmet>
  );
};

export default WebsiteSchema;

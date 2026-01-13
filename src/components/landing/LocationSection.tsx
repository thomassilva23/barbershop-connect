import { useLocation } from '@/hooks/useBarbershopData';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Clock } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';

const LocationSection = () => {
  const { data: location, isLoading } = useLocation();
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.15 });

  if (isLoading) {
    return (
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12">
            <Skeleton className="h-96 w-full rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const defaultLocation = {
    address: 'Rua das Barbearias, 123',
    city: 'São Paulo',
    state: 'SP',
    zip_code: '01234-567',
    description: 'Estamos localizados no coração da cidade, com fácil acesso e estacionamento próximo.',
    google_maps_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.1975880808846!2d-46.65499102387067!3d-23.564892561532186!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce59c8da0aa315%3A0xd59f9431f2c9776a!2sAv.%20Paulista%2C%20S%C3%A3o%20Paulo%20-%20SP!5e0!3m2!1spt-BR!2sbr!4v1704067200000!5m2!1spt-BR!2sbr',
    image_url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=600&q=80',
  };

  const displayLocation = location || defaultLocation;

  return (
    <section id="localizacao" className="py-20 bg-card" ref={ref}>
      <div className="container mx-auto px-4">
        <div 
          className={cn(
            "text-center mb-12 transition-all duration-700 ease-out",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Onde Estamos
          </h2>
          <div className="w-20 h-1 bg-primary rounded mx-auto" />
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <div 
            className={cn(
              "relative h-96 rounded-lg overflow-hidden shadow-2xl transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12"
            )}
            style={{ transitionDelay: isVisible ? '200ms' : '0ms' }}
          >
            {displayLocation.google_maps_url ? (
              <iframe
                src={displayLocation.google_maps_url}
                className="w-full h-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Localização da barbearia"
              />
            ) : (
              <img
                src={displayLocation.image_url || defaultLocation.image_url}
                alt="Localização"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div 
            className={cn(
              "space-y-8 transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"
            )}
            style={{ transitionDelay: isVisible ? '400ms' : '0ms' }}
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <MapPin className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-lg mb-1">Endereço</h3>
                <p className="text-muted-foreground">
                  {displayLocation.address}<br />
                  {displayLocation.city}, {displayLocation.state}<br />
                  {displayLocation.zip_code}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-lg mb-1">Horário de Funcionamento</h3>
                <p className="text-muted-foreground">
                  Terça a Sábado: 09h às 20h<br />
                  Domingo e Segunda: Fechado
                </p>
              </div>
            </div>

            {displayLocation.description && (
              <p className="text-muted-foreground leading-relaxed">
                {displayLocation.description}
              </p>
            )}

            {displayLocation.image_url && (
              <div className="relative">
                <img
                  src={displayLocation.image_url}
                  alt="Fachada da barbearia"
                  className="w-full h-48 object-cover rounded-lg"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationSection;

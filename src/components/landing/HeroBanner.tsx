import { useBanners, useSettings } from '@/hooks/useBarbershopData';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Skeleton } from '@/components/ui/skeleton';
import Autoplay from 'embla-carousel-autoplay';
import { useRef } from 'react';

const HeroBanner = () => {
  const { data: banners, isLoading: bannersLoading } = useBanners();
  const { data: settings } = useSettings();
  const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: false }));

  if (bannersLoading) {
    return (
      <div className="relative h-screen w-full">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  const displayBanners = banners?.length ? banners : [
    { id: '1', title: 'Bem-vindo', subtitle: 'Estilo e tradição', image_url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1920&q=80' },
    { id: '2', title: 'Cortes Premium', subtitle: 'Para o homem moderno', image_url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1920&q=80' },
  ];

  return (
    <section id="home" className="relative h-screen w-full">
      <Carousel
        plugins={[plugin.current]}
        className="h-full w-full"
        opts={{ loop: true }}
      >
        <CarouselContent className="h-full">
          {displayBanners.map((banner) => (
            <CarouselItem key={banner.id} className="h-screen">
              <div className="relative h-full w-full">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${banner.image_url})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-foreground mb-4 animate-fade-in">
                    {settings?.barbershop_name || 'Barbearia Premium'}
                  </h1>
                  <p className="text-xl md:text-2xl text-primary font-medium tracking-wider uppercase animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    {banner.title}
                  </p>
                  {banner.subtitle && (
                    <p className="text-lg text-muted-foreground mt-2 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                      {banner.subtitle}
                    </p>
                  )}
                  <a
                    href="#agendamento"
                    className="mt-8 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-primary/90 transition-all gold-glow animate-fade-in"
                    style={{ animationDelay: '0.6s' }}
                  >
                    Agende seu Horário
                  </a>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-4 bg-card/80 border-primary text-primary hover:bg-primary hover:text-primary-foreground" />
        <CarouselNext className="right-4 bg-card/80 border-primary text-primary hover:bg-primary hover:text-primary-foreground" />
      </Carousel>
    </section>
  );
};

export default HeroBanner;

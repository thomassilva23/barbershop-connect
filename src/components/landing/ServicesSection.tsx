import { useServices } from '@/hooks/useBarbershopData';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';

const ServicesSection = () => {
  const { data: services, isLoading } = useServices();
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  if (isLoading) {
    return (
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <Skeleton className="h-10 w-48 mx-auto mb-12" />
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-72 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const defaultServices = [
    { id: '1', name: 'Corte Tradicional', description: 'Corte clássico com tesoura e máquina', price: 45, duration_minutes: 30, image_url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&q=80' },
    { id: '2', name: 'Barba Completa', description: 'Aparar, modelar e hidratação', price: 35, duration_minutes: 25, image_url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=400&q=80' },
    { id: '3', name: 'Combo Premium', description: 'Corte + barba + tratamento facial', price: 90, duration_minutes: 60, image_url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&q=80' },
  ];

  const displayServices = services?.length ? services : defaultServices;

  return (
    <section id="servicos" className="py-20 bg-background" ref={ref}>
      <div className="container mx-auto px-4">
        <div 
          className={cn(
            "text-center mb-12 transition-all duration-700 ease-out",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Nossos Serviços
          </h2>
          <div className="w-20 h-1 bg-primary rounded mx-auto" />
        </div>

        <div 
          className={cn(
            "transition-all duration-700 ease-out delay-300",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
          )}
        >
          <Carousel
            opts={{ align: 'start', loop: true }}
            className="w-full max-w-6xl mx-auto"
          >
            <CarouselContent className="-ml-4">
              {displayServices.map((service) => (
                <CarouselItem key={service.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                  <Card className="bg-card border-border hover:border-primary transition-all duration-300 group overflow-hidden h-full">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={service.image_url || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&q=80'}
                        alt={service.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                      <div className="absolute bottom-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full font-bold">
                        R$ {Number(service.price).toFixed(2)}
                      </div>
                    </div>
                    <CardHeader>
                      <CardTitle className="text-xl text-foreground">{service.name}</CardTitle>
                      <CardDescription className="text-muted-foreground">
                        {service.duration_minutes} minutos
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">{service.description}</p>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-0 bg-card/80 border-primary text-primary hover:bg-primary hover:text-primary-foreground" />
            <CarouselNext className="right-0 bg-card/80 border-primary text-primary hover:bg-primary hover:text-primary-foreground" />
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;

import { useAboutUs } from '@/hooks/useBarbershopData';
import { Skeleton } from '@/components/ui/skeleton';
import { Scissors } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';

const AboutSection = () => {
  const { data: about, isLoading } = useAboutUs();
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.15 });

  if (isLoading) {
    return (
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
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

  const defaultAbout = {
    title: 'Sobre Nós',
    description: 'Há mais de 20 anos cuidando do estilo masculino com tradição, qualidade e técnicas modernas. Nossa barbearia é um espaço exclusivo onde cada detalhe foi pensado para proporcionar a melhor experiência ao homem contemporâneo.',
    image_url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&q=80'
  };

  const displayAbout = about || defaultAbout;

  return (
    <section id="sobre" className="py-20 bg-card" ref={ref}>
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div 
            className={cn(
              "relative transition-all duration-700 ease-out",
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12"
            )}
          >
            <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-accent/20 rounded-lg blur-xl" />
            <img
              src={displayAbout.image_url || defaultAbout.image_url}
              alt="Sobre a barbearia"
              className="relative w-full h-96 object-cover rounded-lg shadow-2xl"
            />
          </div>
          <div 
            className={cn(
              "space-y-6 transition-all duration-700 ease-out delay-200",
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"
            )}
          >
            <div className="flex items-center gap-3">
              <Scissors className="h-8 w-8 text-primary" />
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">
                {displayAbout.title}
              </h2>
            </div>
            <div className="w-20 h-1 bg-primary rounded" />
            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
              {displayAbout.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

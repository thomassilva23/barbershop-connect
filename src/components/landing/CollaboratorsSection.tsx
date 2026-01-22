import { useCollaborators } from '@/hooks/useBarbershopData';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';

const CollaboratorsSection = () => {
  const { data: collaborators, isLoading } = useCollaborators();
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  if (isLoading) {
    return (
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <Skeleton className="h-10 w-48 mx-auto mb-12" />
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-80 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const defaultCollaborators = [
    { id: '1', name: 'Carlos Silva', description: 'Especialista em cortes clássicos e degradê', image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80' },
    { id: '2', name: 'André Santos', description: 'Mestre em barbas e design facial', image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80' },
    { id: '3', name: 'Ricardo Oliveira', description: 'Expert em cortes modernos e coloração', image_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80' },
  ];

  const displayCollaborators = collaborators?.length ? collaborators : defaultCollaborators;

  const scrollToBooking = (collaboratorId: string) => {
    const bookingSection = document.getElementById('agendamento');
    if (bookingSection) {
      bookingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="colaboradores" className="py-20 bg-card" ref={ref}>
      <div className="container mx-auto px-4">
        <div 
          className={cn(
            "text-center mb-12 transition-all duration-700 ease-out",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Nossa Equipe
          </h2>
          <div className="w-20 h-1 bg-primary rounded mx-auto" />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {displayCollaborators.map((collaborator, index) => (
            <div
              key={collaborator.id}
              className={cn(
                "transition-all duration-700 ease-out",
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
              )}
              style={{ transitionDelay: isVisible ? `${200 + index * 150}ms` : '0ms' }}
            >
              <Card className="bg-background border-border hover:border-primary transition-all duration-300 group overflow-hidden h-full flex flex-col">
                <div className="relative">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={collaborator.image_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80'}
                      alt={collaborator.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <CardHeader className="text-center flex-grow">
                  <CardTitle className="text-xl text-foreground font-display">
                    {collaborator.name}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {collaborator.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center mt-auto">
                  <Button
                    onClick={() => scrollToBooking(collaborator.id)}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                  >
                    <Calendar className="h-4 w-4" />
                    Agendar
                  </Button>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CollaboratorsSection;

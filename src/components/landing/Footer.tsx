import { useSettings } from '@/hooks/useBarbershopData';
import { Scissors, Instagram, Facebook, Phone } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';

const Footer = () => {
  const { data: settings } = useSettings();
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });

  return (
    <footer className="bg-background border-t border-border py-12" ref={ref}>
      <div className="container mx-auto px-4">
        <div 
          className={cn(
            "flex flex-col md:flex-row items-center justify-between gap-8 transition-all duration-700 ease-out",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}
        >
          <div className="flex items-center gap-2">
            <Scissors className="h-6 w-6 text-primary" />
            <span className="font-display text-lg font-bold text-foreground">
              {settings?.barbershop_name || 'Barbearia Premium'}
            </span>
          </div>

          <div className="flex items-center gap-6">
            {settings?.phone && (
              <a
                href={`tel:${settings.phone}`}
                className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone className="h-5 w-5" />
                <span>{settings.phone}</span>
              </a>
            )}
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#"
              className="p-2 bg-muted rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <Instagram className="h-5 w-5" />
            </a>
            <a
              href="#"
              className="p-2 bg-muted rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <Facebook className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div 
          className={cn(
            "mt-8 pt-8 border-t border-border text-center transition-all duration-700 ease-out delay-200",
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} {settings?.barbershop_name || 'Barbearia Premium'}. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

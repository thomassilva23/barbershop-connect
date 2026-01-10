import { useSettings } from '@/hooks/useBarbershopData';
import { Scissors, Instagram, Facebook, Phone } from 'lucide-react';

const Footer = () => {
  const { data: settings } = useSettings();

  return (
    <footer className="bg-background border-t border-border py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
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

        <div className="mt-8 pt-8 border-t border-border text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} {settings?.barbershop_name || 'Barbearia Premium'}. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

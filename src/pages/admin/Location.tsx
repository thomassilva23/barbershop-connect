import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';

const AdminLocation = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: '',
    zip_code: '',
    latitude: '',
    longitude: '',
    google_maps_url: '',
    description: '',
    image_url: '',
  });

  const { data: location, isLoading } = useQuery({
    queryKey: ['admin-location'],
    queryFn: async () => {
      const { data, error } = await supabase.from('location').select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (location) {
      setFormData({
        address: location.address || '',
        city: location.city || '',
        state: location.state || '',
        zip_code: location.zip_code || '',
        latitude: location.latitude?.toString() || '',
        longitude: location.longitude?.toString() || '',
        google_maps_url: location.google_maps_url || '',
        description: location.description || '',
        image_url: location.image_url || '',
      });
    }
  }, [location]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        ...data,
        latitude: data.latitude ? parseFloat(data.latitude) : null,
        longitude: data.longitude ? parseFloat(data.longitude) : null,
      };
      if (location) {
        const { error } = await supabase.from('location').update(payload).eq('id', location.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('location').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-location'] });
      queryClient.invalidateQueries({ queryKey: ['location'] });
      toast({ title: 'Localização atualizada!' });
    },
    onError: () => {
      toast({ title: 'Erro ao salvar', variant: 'destructive' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Localização</h1>
        <p className="text-muted-foreground mt-1">Configure o endereço e mapa</p>
      </div>

      <Card className="bg-card border-border max-w-2xl">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Endereço</Label>
              <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} required className="bg-input border-border" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cidade</Label>
                <Input value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} required className="bg-input border-border" />
              </div>
              <div className="space-y-2">
                <Label>Estado</Label>
                <Input value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} required className="bg-input border-border" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>CEP</Label>
              <Input value={formData.zip_code} onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })} className="bg-input border-border" />
            </div>

            <div className="space-y-2">
              <Label>URL do Google Maps (Embed)</Label>
              <Input value={formData.google_maps_url} onChange={(e) => setFormData({ ...formData, google_maps_url: e.target.value })} placeholder="https://www.google.com/maps/embed?pb=..." className="bg-input border-border" />
              <p className="text-xs text-muted-foreground">Cole a URL de incorporação do Google Maps</p>
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} className="bg-input border-border" />
            </div>

            <div className="space-y-2">
              <Label>URL da Imagem da Fachada</Label>
              <Input value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} className="bg-input border-border" />
            </div>

            {formData.image_url && (
              <img src={formData.image_url} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
            )}

            <Button type="submit" className="gap-2" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Salvar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLocation;

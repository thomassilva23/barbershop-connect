import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';

const AdminAboutUs = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({ title: '', description: '', image_url: '' });

  const { data: aboutUs, isLoading } = useQuery({
    queryKey: ['admin-about-us'],
    queryFn: async () => {
      const { data, error } = await supabase.from('about_us').select('*').limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (aboutUs) {
      setFormData({ title: aboutUs.title, description: aboutUs.description, image_url: aboutUs.image_url || '' });
    }
  }, [aboutUs]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (aboutUs) {
        const { error } = await supabase.from('about_us').update(data).eq('id', aboutUs.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('about_us').insert(data);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-about-us'] });
      queryClient.invalidateQueries({ queryKey: ['about_us'] });
      toast({ title: 'Sobre nós atualizado!' });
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
        <h1 className="font-display text-3xl font-bold text-foreground">Sobre Nós</h1>
        <p className="text-muted-foreground mt-1">Edite as informações da seção Sobre Nós</p>
      </div>

      <Card className="bg-card border-border max-w-2xl">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Título</Label>
              <Input 
                value={formData.title} 
                onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
                required 
                className="bg-input border-border" 
              />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea 
                value={formData.description} 
                onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                required 
                rows={6}
                className="bg-input border-border" 
              />
            </div>
            <div className="space-y-2">
              <Label>URL da Imagem</Label>
              <Input 
                value={formData.image_url} 
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} 
                className="bg-input border-border" 
              />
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

export default AdminAboutUs;

import { useState } from 'react';
import { useCollaborators, useServices, useCollaboratorSchedules, useExistingAppointments } from '@/hooks/useBarbershopData';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Check, Loader2 } from 'lucide-react';
import { format, addDays, getDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { z } from 'zod';

// Validation schema for booking form
const bookingSchema = z.object({
  name: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'Nome contém caracteres inválidos'),
  phone: z.string()
    .regex(/^\+\d{2}\s\d{2}\s\d{4,5}-\d{4}$/, 'Formato de telefone inválido (ex: +55 11 99999-9999)'),
  email: z.string()
    .email('Formato de e-mail inválido')
});

const formatPhone = (value: string) => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 2) return `+${numbers}`;
  if (numbers.length <= 4) return `+${numbers.slice(0, 2)} ${numbers.slice(2)}`;
  if (numbers.length <= 9) return `+${numbers.slice(0, 2)} ${numbers.slice(2, 4)} ${numbers.slice(4)}`;
  return `+${numbers.slice(0, 2)} ${numbers.slice(2, 4)} ${numbers.slice(4, 9)}-${numbers.slice(9, 13)}`;
};

const BookingSection = () => {
  const { data: collaborators } = useCollaborators();
  const { data: services } = useServices();
  const { toast } = useToast();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+55 ');
  const [email, setEmail] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedCollaborator, setSelectedCollaborator] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const dayOfWeek = selectedDate ? getDay(selectedDate) : -1;
  const dateString = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  
  const { data: schedules } = useCollaboratorSchedules(selectedCollaborator || null, dayOfWeek);
  const { data: existingAppointments } = useExistingAppointments(selectedCollaborator || null, dateString);

  const generateTimeSlots = () => {
    if (!schedules?.length) return [];
    
    const slots: string[] = [];
    const bookedTimes = existingAppointments?.map(a => a.appointment_time) || [];
    
    schedules.forEach(schedule => {
      const [startHour, startMin] = schedule.start_time.split(':').map(Number);
      const [endHour, endMin] = schedule.end_time.split(':').map(Number);
      
      let currentHour = startHour;
      let currentMin = startMin;
      
      while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
        const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}:00`;
        if (!bookedTimes.includes(timeStr)) {
          slots.push(`${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`);
        }
        currentMin += 30;
        if (currentMin >= 60) {
          currentHour++;
          currentMin = 0;
        }
      }
    });
    
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    if (formatted.length <= 19) {
      setPhone(formatted);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !phone || !email || !selectedDate || !selectedTime || !selectedCollaborator || !selectedService) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha todos os campos.',
        variant: 'destructive',
      });
      return;
    }

    // Validate inputs with zod schema
    const validationResult = bookingSchema.safeParse({ name: name.trim(), phone, email: email.trim() });
    
    if (!validationResult.success) {
      const firstError = validationResult.error.errors[0];
      toast({
        title: 'Dados inválidos',
        description: firstError.message,
        variant: 'destructive',
      });
      return;
    }

    const validatedData = validationResult.data;
    setIsSubmitting(true);

    try {
      // Create or find customer with validated/sanitized data using upsert
      // This handles duplicate phone numbers by updating the existing customer
      const { data: customer, error: customerError } = await supabase
        .from('customers')
        .upsert(
          { 
            name: validatedData.name.trim(), 
            phone: validatedData.phone,
            email: validatedData.email.toLowerCase() 
          },
          { 
            onConflict: 'phone',
            ignoreDuplicates: false 
          }
        )
        .select()
        .single();

      if (customerError) throw customerError;

      // Create appointment
      const { error: appointmentError } = await supabase
        .from('appointments')
        .insert({
          customer_id: customer.id,
          collaborator_id: selectedCollaborator,
          service_id: selectedService,
          appointment_date: format(selectedDate, 'yyyy-MM-dd'),
          appointment_time: `${selectedTime}:00`,
        });

      if (appointmentError) throw appointmentError;

      // Get service and collaborator names for notification
      const selectedServiceData = services?.find(s => s.id === selectedService);
      const selectedCollaboratorData = collaborators?.find(c => c.id === selectedCollaborator);

      // Send email and WhatsApp notification
      try {
        await supabase.functions.invoke('send-booking-notification', {
          body: {
            customerName: validatedData.name,
            customerEmail: validatedData.email,
            customerPhone: validatedData.phone,
            serviceName: selectedServiceData?.name || 'Serviço',
            collaboratorName: selectedCollaboratorData?.name || 'Profissional',
            appointmentDate: format(selectedDate, 'yyyy-MM-dd'),
            appointmentTime: selectedTime,
            barbershopName: 'Barbearia', // TODO: Get from settings
          },
        });
        console.log('Booking notification sent successfully');
      } catch (notificationError) {
        console.error('Error sending notification:', notificationError);
        // Don't fail the booking if notification fails
      }

      setIsSuccess(true);
      toast({
        title: 'Agendamento realizado!',
        description: 'Você receberá uma confirmação por e-mail em breve.',
      });

      // Reset form
      setTimeout(() => {
        setName('');
        setPhone('+55 ');
        setEmail('');
        setSelectedDate(undefined);
        setSelectedTime('');
        setSelectedCollaborator('');
        setSelectedService('');
        setIsSuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Error creating appointment:', error);
      toast({
        title: 'Erro ao agendar',
        description: 'Tente novamente mais tarde.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <section id="agendamento" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <Card className="max-w-xl mx-auto bg-card border-primary">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="h-10 w-10 text-primary-foreground" />
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground mb-2">
                Agendamento Confirmado!
              </h3>
              <p className="text-muted-foreground">
                Você receberá um lembrete 24h antes do seu horário.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section id="agendamento" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Agende seu Horário
          </h2>
          <div className="w-20 h-1 bg-primary rounded mx-auto" />
        </div>

        <Card className="max-w-xl mx-auto bg-card border-border">
          <CardHeader>
            <CardTitle className="text-center text-foreground">
              Preencha seus dados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome completo</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="bg-input border-border"
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={handlePhoneChange}
                  placeholder="+55 11 99999-9999"
                  className="bg-input border-border"
                  maxLength={19}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-2">
                <Label>Serviço</Label>
                <Select value={selectedService} onValueChange={setSelectedService}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="Selecione o serviço" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    {services?.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name} - R$ {Number(service.price).toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Profissional</Label>
                <Select value={selectedCollaborator} onValueChange={(value) => {
                  setSelectedCollaborator(value);
                  setSelectedTime('');
                }}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="Selecione o profissional" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    {collaborators?.map((collaborator) => (
                      <SelectItem key={collaborator.id} value={collaborator.id}>
                        {collaborator.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Data</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal bg-input border-border",
                        !selectedDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP", { locale: ptBR }) : "Selecione a data"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-popover border-border" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => {
                        setSelectedDate(date);
                        setSelectedTime('');
                      }}
                      disabled={(date) => date < new Date() || date > addDays(new Date(), 30)}
                      initialFocus
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {selectedCollaborator && selectedDate && (
                <div className="space-y-2">
                  <Label>Horário</Label>
                  <Select value={selectedTime} onValueChange={setSelectedTime}>
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue placeholder="Selecione o horário" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {timeSlots.length > 0 ? (
                        timeSlots.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          Nenhum horário disponível
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gold-glow"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Agendando...
                  </>
                ) : (
                  'Confirmar Agendamento'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default BookingSection;

-- Add notification tracking column to appointments table
ALTER TABLE public.appointments ADD COLUMN notification_sent_at TIMESTAMP WITH TIME ZONE;

-- Enable pg_net extension for HTTP calls from database triggers
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Create function to send appointment notification via Edge Function
CREATE OR REPLACE FUNCTION public.trigger_appointment_notification()
RETURNS TRIGGER AS $$
DECLARE
  customer_record RECORD;
  service_record RECORD;
  collaborator_record RECORD;
  settings_record RECORD;
  supabase_url TEXT;
BEGIN
  -- Only trigger on INSERT and if notification not already sent
  IF TG_OP = 'INSERT' AND NEW.notification_sent_at IS NULL THEN
    -- Get customer info
    SELECT name, phone, email INTO customer_record
    FROM public.customers
    WHERE id = NEW.customer_id;

    -- Get service info
    SELECT name INTO service_record
    FROM public.services
    WHERE id = NEW.service_id;

    -- Get collaborator info
    SELECT name INTO collaborator_record
    FROM public.collaborators
    WHERE id = NEW.collaborator_id;

    -- Get barbershop name from settings
    SELECT barbershop_name INTO settings_record
    FROM public.settings
    LIMIT 1;

    -- Get Supabase URL from environment
    supabase_url := current_setting('app.settings.supabase_url', true);
    
    -- If supabase_url is not set, try to use a fallback
    IF supabase_url IS NULL OR supabase_url = '' THEN
      supabase_url := 'https://pybnetouvghdgkwmcsmm.supabase.co';
    END IF;

    -- Call the Edge Function using pg_net
    PERFORM extensions.http_post(
      url := supabase_url || '/functions/v1/send-booking-notification',
      body := jsonb_build_object(
        'appointment_id', NEW.id,
        'customer_name', customer_record.name,
        'customer_email', customer_record.email,
        'customer_phone', customer_record.phone,
        'service_name', service_record.name,
        'collaborator_name', collaborator_record.name,
        'appointment_date', NEW.appointment_date::TEXT,
        'appointment_time', NEW.appointment_time::TEXT,
        'barbershop_name', COALESCE(settings_record.barbershop_name, 'Barbearia')
      )::TEXT,
      headers := '{"Content-Type": "application/json"}'::JSONB
    );

    -- Mark notification as sent
    NEW.notification_sent_at := now();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger on appointments table
DROP TRIGGER IF EXISTS on_appointment_created_send_notification ON public.appointments;
CREATE TRIGGER on_appointment_created_send_notification
  BEFORE INSERT ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.trigger_appointment_notification();
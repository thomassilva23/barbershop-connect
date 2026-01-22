-- Create a secure configuration table for internal settings
-- This table stores the notification secret that the trigger uses
CREATE TABLE IF NOT EXISTS public.internal_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on the config table - only accessible via SECURITY DEFINER functions
ALTER TABLE public.internal_config ENABLE ROW LEVEL SECURITY;

-- No public policies - table is only accessible through SECURITY DEFINER functions

-- Create a secure function to get config values (only callable by database triggers/functions)
CREATE OR REPLACE FUNCTION public.get_internal_config(config_key TEXT)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT value FROM public.internal_config WHERE key = config_key;
$$;

-- Update the trigger function to use the secure config table
CREATE OR REPLACE FUNCTION public.trigger_appointment_notification()
RETURNS TRIGGER AS $$
DECLARE
  customer_record RECORD;
  service_record RECORD;
  collaborator_record RECORD;
  settings_record RECORD;
  supabase_url TEXT;
  function_secret TEXT;
BEGIN
  -- Only trigger on INSERT and if notification not already sent
  IF TG_OP = 'INSERT' AND NEW.notification_sent_at IS NULL THEN
    -- Get function secret from internal config
    function_secret := public.get_internal_config('notification_function_secret');
    
    -- If no secret configured, skip notification but log warning
    IF function_secret IS NULL OR function_secret = '' THEN
      RAISE WARNING 'notification_function_secret not configured - skipping notification';
      RETURN NEW;
    END IF;
    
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

    -- Call the Edge Function using pg_net WITH Authorization header
    PERFORM extensions.http_post(
      url := supabase_url || '/functions/v1/send-booking-notification',
      body := jsonb_build_object(
        'customerName', customer_record.name,
        'customerEmail', customer_record.email,
        'customerPhone', customer_record.phone,
        'serviceName', service_record.name,
        'collaboratorName', collaborator_record.name,
        'appointmentDate', NEW.appointment_date::TEXT,
        'appointmentTime', NEW.appointment_time::TEXT,
        'barbershopName', COALESCE(settings_record.barbershop_name, 'Barbearia')
      )::TEXT,
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || function_secret
      )
    );

    -- Mark notification as sent
    NEW.notification_sent_at := now();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
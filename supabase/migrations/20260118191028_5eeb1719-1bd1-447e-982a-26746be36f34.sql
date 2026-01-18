-- Drop the public read policy on settings
DROP POLICY IF EXISTS "Configurações são visíveis publicamente" ON public.settings;

-- Create a secure view for public settings (non-sensitive data only)
CREATE OR REPLACE VIEW public.public_settings AS
SELECT 
  id,
  barbershop_name,
  logo_url,
  created_at,
  updated_at
FROM public.settings;

-- Grant select on the view to anon and authenticated users
GRANT SELECT ON public.public_settings TO anon;
GRANT SELECT ON public.public_settings TO authenticated;
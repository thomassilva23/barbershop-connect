-- Drop and recreate the view with SECURITY INVOKER to prevent security definer issues
DROP VIEW IF EXISTS public.public_settings;

CREATE OR REPLACE VIEW public.public_settings 
WITH (security_invoker = true)
AS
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

-- Create a new RLS policy on settings that allows SELECT only for admins
CREATE POLICY "Only admins can read settings"
ON public.settings
FOR SELECT
TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.admin_profiles
  WHERE admin_profiles.user_id = auth.uid()
));
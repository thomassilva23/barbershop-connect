-- Fix admin_profiles RLS policy to prevent self-registration
-- Only existing admins can create new admin profiles

DROP POLICY IF EXISTS "Admins podem inserir perfis" ON public.admin_profiles;

-- Create a security definer function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE user_id = _user_id
  )
$$;

-- Only existing admins can insert new admin profiles
CREATE POLICY "Only admins can insert profiles" 
ON public.admin_profiles 
FOR INSERT 
TO authenticated
WITH CHECK (public.is_admin(auth.uid()));
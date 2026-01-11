-- Fix customers table RLS - ensure SELECT requires admin authentication
-- The current policy seems correct but let's explicitly recreate it to ensure it works properly

-- First, verify RLS is enabled (it should be)
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Drop any potentially conflicting policies and recreate the admin-only SELECT
DROP POLICY IF EXISTS "Admins podem ver clientes" ON public.customers;
DROP POLICY IF EXISTS "Customers public read" ON public.customers;

-- Recreate admin-only SELECT policy with explicit restriction
CREATE POLICY "Admins podem ver clientes" 
ON public.customers 
FOR SELECT 
TO authenticated
USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid()));

-- Keep the INSERT policy for public booking (already exists as "Clientes podem se cadastrar")
-- This allows unauthenticated users to create customers for booking
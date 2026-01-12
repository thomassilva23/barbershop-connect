-- Fix 1: Add unique constraint on customers phone to prevent duplicates
ALTER TABLE public.customers 
  ADD CONSTRAINT customers_phone_unique UNIQUE (phone);

-- Fix 2: Add server-side validation trigger for customer data
CREATE OR REPLACE FUNCTION public.validate_customer_data()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate phone format (Brazilian format: +XX XX XXXXX-XXXX or +XX XX XXXX-XXXX)
  IF NEW.phone !~ '^\+\d{2}\s\d{2}\s\d{4,5}-\d{4}$' THEN
    RAISE EXCEPTION 'Invalid phone format';
  END IF;
  
  -- Validate name (2-100 chars, only letters and spaces)
  IF length(trim(NEW.name)) < 2 OR length(trim(NEW.name)) > 100 THEN
    RAISE EXCEPTION 'Invalid name length';
  END IF;
  
  IF NEW.name !~ '^[a-zA-ZÀ-ÿ\s]+$' THEN
    RAISE EXCEPTION 'Invalid name characters';
  END IF;
  
  -- Trim and normalize the name
  NEW.name := trim(NEW.name);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER validate_customer_trigger
  BEFORE INSERT OR UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.validate_customer_data();

-- Fix 3: Add RPC function for checking admin access (for client-side verification)
CREATE OR REPLACE FUNCTION public.check_admin_access()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE user_id = auth.uid()
  )
$$;
-- Add email column to customers table
ALTER TABLE public.customers 
  ADD COLUMN IF NOT EXISTS email TEXT;

-- Add email validation (basic format check)
ALTER TABLE public.customers 
  ADD CONSTRAINT customers_email_format 
  CHECK (email IS NULL OR email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');

-- Update validation function to include email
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
  
  -- Validate email if provided
  IF NEW.email IS NOT NULL AND NEW.email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
    RAISE EXCEPTION 'Invalid email format';
  END IF;
  
  -- Trim and normalize the name
  NEW.name := trim(NEW.name);
  
  -- Trim email if provided
  IF NEW.email IS NOT NULL THEN
    NEW.email := lower(trim(NEW.email));
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;
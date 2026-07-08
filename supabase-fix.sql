-- ZOR PRINT required fixes
-- Supabase SQL Editor me ek baar run karo.

-- RLS disable for custom mobile/password portal reads/writes
ALTER TABLE IF EXISTS public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.services DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.wallet_requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.service_requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.complaints DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.announcements DISABLE ROW LEVEL SECURITY;

-- service_requests me old + new columns safe add
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS service_name text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS service text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS charge numeric DEFAULT 0;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS amount numeric DEFAULT 0;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS details text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS status text DEFAULT 'Pending';
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS mobile text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS user_file_name text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS user_file_url text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS pdf_name text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS pdf_url text;
ALTER TABLE IF EXISTS public.service_requests ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- old rows normalize
UPDATE public.service_requests
SET service_name = COALESCE(service_name, service),
    service = COALESCE(service, service_name),
    charge = COALESCE(NULLIF(charge, 0), amount, 0),
    amount = COALESCE(NULLIF(amount, 0), charge, 0),
    status = COALESCE(status, 'Pending')
WHERE true;

-- wallet_requests required columns
ALTER TABLE IF EXISTS public.wallet_requests ADD COLUMN IF NOT EXISTS user_name text;
ALTER TABLE IF EXISTS public.wallet_requests ADD COLUMN IF NOT EXISTS mobile text;
ALTER TABLE IF EXISTS public.wallet_requests ADD COLUMN IF NOT EXISTS amount numeric DEFAULT 0;
ALTER TABLE IF EXISTS public.wallet_requests ADD COLUMN IF NOT EXISTS utr text;
ALTER TABLE IF EXISTS public.wallet_requests ADD COLUMN IF NOT EXISTS method text;
ALTER TABLE IF EXISTS public.wallet_requests ADD COLUMN IF NOT EXISTS status text DEFAULT 'Pending';
ALTER TABLE IF EXISTS public.wallet_requests ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- services rate/charge sync
ALTER TABLE IF EXISTS public.services ADD COLUMN IF NOT EXISTS rate numeric DEFAULT 0;
ALTER TABLE IF EXISTS public.services ADD COLUMN IF NOT EXISTS charge numeric DEFAULT 0;
ALTER TABLE IF EXISTS public.services ADD COLUMN IF NOT EXISTS active boolean DEFAULT true;
ALTER TABLE IF EXISTS public.services ADD COLUMN IF NOT EXISTS status text DEFAULT 'Active';
UPDATE public.services
SET rate = COALESCE(NULLIF(rate, 0), charge, 0),
    charge = COALESCE(NULLIF(charge, 0), rate, 0),
    active = COALESCE(active, status IS NULL OR lower(status)='active'),
    status = CASE WHEN COALESCE(active, true) THEN 'Active' ELSE 'Inactive' END;

-- Atomic function: balance cut + request create
CREATE OR REPLACE FUNCTION public.create_service_request(
  p_user_id uuid,
  p_service text,
  p_charge numeric,
  p_details text DEFAULT ''
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_balance numeric;
  v_mobile text;
BEGIN
  SELECT balance, mobile INTO v_balance, v_mobile
  FROM public.users
  WHERE id = p_user_id
  FOR UPDATE;

  IF v_balance IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  IF v_balance < p_charge THEN
    RAISE EXCEPTION 'Insufficient Balance';
  END IF;

  UPDATE public.users
  SET balance = v_balance - p_charge
  WHERE id = p_user_id;

  INSERT INTO public.service_requests (
    user_id, service, service_name, charge, amount, details, status, mobile, created_at
  ) VALUES (
    p_user_id, p_service, p_service, p_charge, p_charge, p_details, 'Pending', v_mobile, now()
  );
END;
$$;

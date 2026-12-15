-- ==============================================================================
-- REVIEW-ONLY MIGRATION: DIAMOND LIFETIME ACCESS (FUTURE FULFILLMENTS)
-- DO NOT EXECUTE AUTOMATICALLY ON PRODUCTION.
--
-- Purpose:
--   Aligns future Diamond purchases in public.grant_entitlement_on_capture with
--   the confirmed decision that Diamond is also Lifetime access.
--   Does NOT modify historical invoices, existing orders, product IDs, prices,
--   legal entities or payment recipients.
--
-- Optional: Review Step 4 separately before converting any existing active
-- Diamond grants (where expires_at IS NOT NULL) to lifetime (expires_at = NULL).
-- ==============================================================================

-- Step 1 (Before-state read-only verification):
SELECT pg_get_functiondef(p.oid) AS current_grant_entitlement_on_capture
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'grant_entitlement_on_capture';

SELECT id, email, access_tier, source_type, status, expires_at, created_at
FROM public.member_access_grants
WHERE access_tier = 'diamond'
ORDER BY created_at DESC;

-- Step 2 (Forward change: save the exact output of Step 1 above first as your rollback backup!):
-- Replace the Diamond block inside public.grant_entitlement_on_capture so that:
--   v_diamond_expiry := NULL;
--   v_includes_desc := 'Diamond Elite Access · Includes Lifetime Diamond Access + Lifetime Gold Access + Lifetime Silver Access';
--   v_term_desc := 'Lifetime Access';
--   WHEN v_order.product_id = 'diamond' THEN 'Diamond Elite Access (Lifetime)'
--   WHEN v_order.product_id = 'diamond_renewal' THEN 'Diamond Elite Access (Renewal)'
--
-- Safe dynamic patch verifying the live function definition before replacing:
DO $$
DECLARE
  v_def TEXT;
  v_updated TEXT;
BEGIN
  SELECT pg_get_functiondef(p.oid)
  INTO v_def
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.proname = 'grant_entitlement_on_capture';

  IF v_def IS NULL THEN
    RAISE EXCEPTION 'Function public.grant_entitlement_on_capture not found.';
  END IF;

  v_updated := v_def;
  v_updated := replace(v_updated, 'v_diamond_expiry := (v_now + interval ''1 year'');', 'v_diamond_expiry := NULL;');
  v_updated := replace(
    v_updated,
    'Diamond Elite Access · Includes 12 Months Diamond Access + Lifetime Gold Access + Lifetime Silver Access',
    'Diamond Elite Access · Includes Lifetime Diamond Access + Lifetime Gold Access + Lifetime Silver Access'
  );
  v_updated := replace(
    v_updated,
    'v_term_desc := ''Diamond term: Valid until '' || to_char(v_diamond_expiry, ''DD Mon YYYY 11:59:59 PM IST'') || '' · Silver & Gold: Lifetime'';',
    'v_term_desc := ''Lifetime Access'';'
  );
  v_updated := replace(v_updated, 'Diamond Elite Access (Annual)', 'Diamond Elite Access (Lifetime)');

  IF v_updated = v_def THEN
    RAISE NOTICE 'No legacy 12-month Diamond strings matched; function may already be updated. Inspect Step 1 output manually.';
  ELSE
    EXECUTE v_updated;
    RAISE NOTICE 'Updated public.grant_entitlement_on_capture for future lifetime Diamond grants.';
  END IF;
END $$;

-- Step 3 (After-state verification):
SELECT
  position('interval ''1 year''' IN pg_get_functiondef(p.oid)) AS legacy_year_interval_pos,
  position('Lifetime Diamond Access' IN pg_get_functiondef(p.oid)) AS lifetime_diamond_pos
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'grant_entitlement_on_capture';

-- Step 4 (OPTIONAL - execute ONLY if founder explicitly approves converting existing active Diamond grants):
-- UPDATE public.member_access_grants
-- SET expires_at = NULL
-- WHERE access_tier = 'diamond'
--   AND status = 'active'
--   AND expires_at IS NOT NULL;

-- Rollback procedure:
-- Re-run the exact CREATE OR REPLACE FUNCTION definition saved from Step 1.
-- Do NOT touch historical rows in public.invoices or public.orders.

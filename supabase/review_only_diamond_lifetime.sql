-- ==============================================================================
-- REVIEW-ONLY MIGRATION: DIAMOND LIFETIME ACCESS (FUTURE PURCHASES ONLY)
-- DO NOT EXECUTE AUTOMATICALLY ON PRODUCTION.
--
-- Safety guarantees:
--   1. Explicitly fails with RAISE EXCEPTION if the function or ANY expected
--      legacy text snippet is missing (no silent partial updates).
--   2. Re-verifies the updated function body after execution and rolls back the
--      transaction if any legacy 12-month Diamond wording remains or any
--      required lifetime wording is missing.
--   3. Preserves historical invoices, existing orders, product IDs, prices,
--      legal entities, payment recipients and existing customer entitlements.
-- ==============================================================================

-- Step 1 (Before-state read-only verification; SAVE THIS OUTPUT for rollback):
SELECT pg_get_functiondef(p.oid) AS before_grant_entitlement_on_capture
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'grant_entitlement_on_capture';

SELECT id, email, access_tier, source_type, status, expires_at, created_at
FROM public.member_access_grants
WHERE access_tier = 'diamond'
ORDER BY created_at DESC;

-- Step 2 (Atomic conditional replacement with strict assertions):
BEGIN;

DO $$
DECLARE
  v_def TEXT;
  v_updated TEXT;
  v_verify TEXT;
  v_old_expiry CONSTANT TEXT := 'v_diamond_expiry := (v_now + interval ''1 year'');';
  v_new_expiry CONSTANT TEXT := 'v_diamond_expiry := NULL;';
  v_old_includes CONSTANT TEXT := 'Diamond Elite Access · Includes 12 Months Diamond Access + Lifetime Gold Access + Lifetime Silver Access';
  v_new_includes CONSTANT TEXT := 'Diamond Elite Access · Includes Lifetime Diamond Access + Lifetime Gold Access + Lifetime Silver Access';
  v_old_term CONSTANT TEXT := 'v_term_desc := ''Diamond term: Valid until '' || to_char(v_diamond_expiry, ''DD Mon YYYY 11:59:59 PM IST'') || '' · Silver & Gold: Lifetime'';';
  v_new_term CONSTANT TEXT := 'v_term_desc := ''Lifetime Access'';';
  v_old_inv_name CONSTANT TEXT := 'WHEN v_order.product_id = ''diamond'' THEN ''Diamond Elite Access (Annual)''';
  v_new_inv_name CONSTANT TEXT := 'WHEN v_order.product_id = ''diamond'' THEN ''Diamond Elite Access (Lifetime)''';
BEGIN
  SELECT pg_get_functiondef(p.oid)
  INTO v_def
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.proname = 'grant_entitlement_on_capture';

  IF v_def IS NULL THEN
    RAISE EXCEPTION 'ABORT: public.grant_entitlement_on_capture not found.';
  END IF;

  IF position(v_old_expiry IN v_def) = 0 THEN
    RAISE EXCEPTION 'ABORT: Expected Diamond expiry line not found: %', v_old_expiry;
  END IF;

  IF position(v_old_includes IN v_def) = 0 THEN
    RAISE EXCEPTION 'ABORT: Expected Diamond includes description not found: %', v_old_includes;
  END IF;

  IF position(v_old_term IN v_def) = 0 THEN
    RAISE EXCEPTION 'ABORT: Expected Diamond term description not found: %', v_old_term;
  END IF;

  IF position(v_old_inv_name IN v_def) = 0 THEN
    RAISE EXCEPTION 'ABORT: Expected Diamond invoice product name not found: %', v_old_inv_name;
  END IF;

  v_updated := v_def;
  v_updated := replace(v_updated, v_old_expiry, v_new_expiry);
  v_updated := replace(v_updated, v_old_includes, v_new_includes);
  v_updated := replace(v_updated, v_old_term, v_new_term);
  v_updated := replace(v_updated, v_old_inv_name, v_new_inv_name);

  EXECUTE v_updated;

  -- Post-execution invariant assertions (rollback transaction on failure)
  SELECT pg_get_functiondef(p.oid)
  INTO v_verify
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.proname = 'grant_entitlement_on_capture';

  IF position(v_old_expiry IN v_verify) > 0
     OR position(v_old_includes IN v_verify) > 0
     OR position(v_old_term IN v_verify) > 0
     OR position(v_old_inv_name IN v_verify) > 0 THEN
    RAISE EXCEPTION 'ABORT: Legacy 12-month Diamond wording remained after patch.';
  END IF;

  IF position(v_new_expiry IN v_verify) = 0
     OR position(v_new_includes IN v_verify) = 0
     OR position(v_new_term IN v_verify) = 0
     OR position(v_new_inv_name IN v_verify) = 0 THEN
    RAISE EXCEPTION 'ABORT: Required Lifetime Diamond wording missing after patch.';
  END IF;

  RAISE NOTICE 'SUCCESS: public.grant_entitlement_on_capture verified for future lifetime Diamond access and matching invoice wording.';
END $$;

COMMIT;

-- Step 3 (After-state read-only verification):
SELECT
  position('interval ''1 year''' IN pg_get_functiondef(p.oid)) AS legacy_year_interval_pos,
  position('v_diamond_expiry := NULL;' IN pg_get_functiondef(p.oid)) AS lifetime_expiry_pos,
  position('Includes Lifetime Diamond Access' IN pg_get_functiondef(p.oid)) AS lifetime_includes_pos,
  position('Diamond Elite Access (Lifetime)' IN pg_get_functiondef(p.oid)) AS lifetime_invoice_pos
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'grant_entitlement_on_capture';

-- Step 4 (OPTIONAL - execute ONLY with explicit founder approval to convert
-- existing active Diamond grants to lifetime; never alters historical invoices):
-- UPDATE public.member_access_grants
-- SET expires_at = NULL
-- WHERE access_tier = 'diamond'
--   AND status = 'active'
--   AND expires_at IS NOT NULL;

-- Rollback procedure:
-- Re-execute the exact CREATE OR REPLACE FUNCTION output saved from Step 1.
-- Do NOT alter rows in public.invoices or public.orders.

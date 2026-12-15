-- ==============================================================================
-- REVIEW-ONLY NON-DESTRUCTIVE DATA PATCH
-- DO NOT EXECUTE AUTOMATICALLY ON PRODUCTION.
--
-- Updates Gold and Diamond database-managed bullet copy (if those columns exist)
-- to remove legacy advisory references and reflect Diamond lifetime access.
-- Does NOT modify pricing, product IDs, legal entities, historical orders,
-- historical invoices, customer access or existing entitlements.
-- ==============================================================================

-- Step 1 (Before-state read-only check):
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'commerce_settings'
  AND (
    column_name ILIKE '%bullet%'
    OR column_name ILIKE '%policy%'
    OR column_name ILIKE '%desc%'
  )
ORDER BY column_name;

SELECT
  to_jsonb(cs) -> 'gold_included_bullets' AS gold_included_bullets,
  to_jsonb(cs) -> 'diamond_included_bullets' AS diamond_included_bullets
FROM public.commerce_settings cs
WHERE cs.id = 1;

-- Step 2 (Conditional patch: runs only if columns exist):
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'commerce_settings'
      AND column_name = 'gold_included_bullets'
  ) THEN
    ALTER TABLE public.commerce_settings
      ALTER COLUMN gold_included_bullets SET DEFAULT E'• Lifetime Silver access + complete Gold curriculum\n• Advanced household money management and continuity education sessions\n• Quarterly interactive educational review sessions\n• Priority cohort positioning';

    UPDATE public.commerce_settings
    SET gold_included_bullets = E'• Lifetime Silver access + complete Gold curriculum\n• Advanced household money management and continuity education sessions\n• Quarterly interactive educational review sessions\n• Priority cohort positioning'
    WHERE id = 1;

    RAISE NOTICE 'Updated gold_included_bullets default and row id = 1.';
  ELSE
    RAISE NOTICE 'Column gold_included_bullets does not exist; no change made.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'commerce_settings'
      AND column_name = 'diamond_included_bullets'
  ) THEN
    ALTER TABLE public.commerce_settings
      ALTER COLUMN diamond_included_bullets SET DEFAULT E'• Lifetime Silver and Gold membership\n• Lifetime Diamond advanced educational programme access\n• Advanced estate, continuity and tax awareness learning modules';

    UPDATE public.commerce_settings
    SET diamond_included_bullets = E'• Lifetime Silver and Gold membership\n• Lifetime Diamond advanced educational programme access\n• Advanced estate, continuity and tax awareness learning modules'
    WHERE id = 1;

    RAISE NOTICE 'Updated diamond_included_bullets default and row id = 1.';
  ELSE
    RAISE NOTICE 'Column diamond_included_bullets does not exist; no change made.';
  END IF;
END $$;

-- Step 3 (After-state read-only verification):
SELECT
  to_jsonb(cs) -> 'gold_included_bullets' AS gold_included_bullets,
  to_jsonb(cs) -> 'diamond_included_bullets' AS diamond_included_bullets
FROM public.commerce_settings cs
WHERE cs.id = 1;

-- Rollback procedure:
-- Restore the previous values captured in Step 1 using a standard UPDATE on
-- public.commerce_settings WHERE id = 1 if those columns existed before running.

-- ==============================================================================
-- READ-ONLY SCHEMA & RPC VERIFICATION SCRIPT (NO WRITES)
-- Run in Supabase SQL Editor to compare live database definitions against the
-- committed SQL files (20261214230000_ads_attribution_and_learning_interest.sql
-- and review_only_diamond_lifetime.sql).
-- ==============================================================================

-- 1. Verify expected columns on public.registrations
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'registrations'
  AND column_name IN (
    'whatsapp_consent',
    'consent_at',
    'whatsapp_consent_source',
    'whatsapp_consent_version',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'gclid',
    'gbraid',
    'wbraid',
    'referrer',
    'referring_domain',
    'landing_path',
    'registration_source',
    'first_touch_json',
    'last_touch_json',
    'learning_interest'
  )
ORDER BY column_name;

-- 2. Inspect deployed register_attendee definition for transactional consent & attribution
SELECT
  position('consent_at' IN pg_get_functiondef(p.oid)) > 0 AS writes_consent_at,
  position('whatsapp_consent_source' IN pg_get_functiondef(p.oid)) > 0 AS writes_consent_source,
  position('whatsapp_consent_version' IN pg_get_functiondef(p.oid)) > 0 AS writes_consent_version,
  position('gclid' IN pg_get_functiondef(p.oid)) > 0 AS writes_gclid,
  position('first_touch_json' IN pg_get_functiondef(p.oid)) > 0 AS writes_first_touch,
  position('last_touch_json' IN pg_get_functiondef(p.oid)) > 0 AS writes_last_touch,
  pg_get_functiondef(p.oid) AS register_attendee_sql
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'register_attendee';

-- 3. Verify record_learning_interest RPC exists
SELECT p.proname, pg_get_function_identity_arguments(p.oid) AS args
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'record_learning_interest';

-- 4. Verify commerce_settings bullet columns (if present) and grant_entitlement_on_capture state
SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'commerce_settings'
  AND column_name IN ('gold_included_bullets', 'diamond_included_bullets')
ORDER BY column_name;

SELECT
  position('interval ''1 year''' IN pg_get_functiondef(p.oid)) > 0 AS diamond_still_1_year,
  position('v_diamond_expiry := NULL;' IN pg_get_functiondef(p.oid)) > 0 AS diamond_is_lifetime
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'grant_entitlement_on_capture';

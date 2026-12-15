-- Backward-compatible, additive migration for Google Ads attribution,
-- optional post-registration learning interest, and WhatsApp consent evidence.
-- Safe to run on production: preserves all historical registration records,
-- existing RPC signatures (admin_leads), and existing integrations.
--
-- Note: Worksheet download tracking was removed because the One-Page Money Reality
-- Sheet is distributed exclusively via a separate link during the live Masterclass.

ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS gclid text,
  ADD COLUMN IF NOT EXISTS gbraid text,
  ADD COLUMN IF NOT EXISTS wbraid text,
  ADD COLUMN IF NOT EXISTS referring_domain text,
  ADD COLUMN IF NOT EXISTS registration_source text,
  ADD COLUMN IF NOT EXISTS first_touch_json jsonb,
  ADD COLUMN IF NOT EXISTS last_touch_json jsonb,
  ADD COLUMN IF NOT EXISTS learning_interest text,
  ADD COLUMN IF NOT EXISTS whatsapp_consent_source text,
  ADD COLUMN IF NOT EXISTS whatsapp_consent_version text;

CREATE INDEX IF NOT EXISTS registrations_utm_campaign_idx
  ON public.registrations (utm_campaign);

CREATE INDEX IF NOT EXISTS registrations_registration_source_idx
  ON public.registrations (registration_source);

-- Update register_attendee to persist extended attribution and WhatsApp consent
-- evidence without ever overwriting existing valid source attribution with empty
-- or direct values on duplicate updates.
CREATE OR REPLACE FUNCTION public.register_attendee(p jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(p->>'email'));
  v_session date := (p->>'session_date')::date;
  v_phone text := coalesce(p->>'phone_e164', '');
  v_wa_consent boolean := coalesce((p->>'whatsapp_consent')::boolean, false);
  v_existing public.registrations;
  v_id uuid;
BEGIN
  IF v_email IS NULL OR v_email = '' OR v_session IS NULL THEN
    RAISE EXCEPTION 'email and session_date are required';
  END IF;

  SELECT * INTO v_existing
  FROM public.registrations
  WHERE email = v_email AND session_date = v_session
  LIMIT 1;

  IF v_existing.id IS NOT NULL THEN
    UPDATE public.registrations SET
      full_name = coalesce(nullif(trim(p->>'full_name'), ''), full_name),
      phone_e164 = CASE WHEN v_phone <> '' THEN v_phone ELSE phone_e164 END,
      whatsapp_consent = v_wa_consent OR whatsapp_consent,
      consent_at = CASE
        WHEN v_wa_consent THEN coalesce(consent_at, now())
        ELSE consent_at END,
      whatsapp_consent_source = CASE
        WHEN v_wa_consent THEN coalesce(whatsapp_consent_source, nullif(p->>'whatsapp_consent_source', ''))
        ELSE whatsapp_consent_source END,
      whatsapp_consent_version = CASE
        WHEN v_wa_consent THEN coalesce(whatsapp_consent_version, nullif(p->>'whatsapp_consent_version', ''))
        ELSE whatsapp_consent_version END,
      voice_consent = coalesce((p->>'voice_consent')::boolean, false) OR voice_consent,
      voice_consent_at = CASE
        WHEN coalesce((p->>'voice_consent')::boolean, false) OR voice_consent
          THEN coalesce(voice_consent_at, now())
        ELSE NULL END,
      profile_type = coalesce(nullif(p->>'profile_type', ''), profile_type),
      pain_point = coalesce(nullif(p->>'pain_point', ''), pain_point),
      utm_source = coalesce(nullif(utm_source, ''), nullif(p->>'utm_source', '')),
      utm_medium = coalesce(nullif(utm_medium, ''), nullif(p->>'utm_medium', '')),
      utm_campaign = coalesce(nullif(utm_campaign, ''), nullif(p->>'utm_campaign', '')),
      utm_content = coalesce(nullif(utm_content, ''), nullif(p->>'utm_content', '')),
      utm_term = coalesce(nullif(utm_term, ''), nullif(p->>'utm_term', '')),
      referrer = coalesce(nullif(referrer, ''), nullif(p->>'referrer', '')),
      landing_path = coalesce(nullif(landing_path, ''), nullif(p->>'landing_path', '')),
      gclid = coalesce(nullif(gclid, ''), nullif(p->>'gclid', '')),
      gbraid = coalesce(nullif(gbraid, ''), nullif(p->>'gbraid', '')),
      wbraid = coalesce(nullif(wbraid, ''), nullif(p->>'wbraid', '')),
      referring_domain = coalesce(nullif(referring_domain, ''), nullif(p->>'referring_domain', '')),
      registration_source = CASE
        WHEN registration_source IS NOT NULL AND registration_source <> '' AND registration_source <> 'direct'
          THEN registration_source
        ELSE coalesce(nullif(p->>'registration_source', ''), registration_source)
      END,
      first_touch_json = coalesce(first_touch_json, p->'first_touch_json'),
      last_touch_json = coalesce(p->'last_touch_json', last_touch_json)
    WHERE id = v_existing.id
    RETURNING id INTO v_id;

    RETURN v_id;
  END IF;

  INSERT INTO public.registrations (
    full_name, email, phone_e164, whatsapp_consent, consent_at,
    whatsapp_consent_source, whatsapp_consent_version,
    voice_consent, voice_consent_at, profile_type, pain_point, session_date,
    utm_source, utm_medium, utm_campaign, utm_content, utm_term,
    referrer, landing_path,
    gclid, gbraid, wbraid, referring_domain, registration_source,
    first_touch_json, last_touch_json
  ) VALUES (
    coalesce(nullif(trim(p->>'full_name'), ''), 'Guest'),
    v_email,
    v_phone,
    v_wa_consent,
    CASE WHEN v_wa_consent THEN now() ELSE NULL END,
    CASE WHEN v_wa_consent THEN nullif(p->>'whatsapp_consent_source', '') ELSE NULL END,
    CASE WHEN v_wa_consent THEN nullif(p->>'whatsapp_consent_version', '') ELSE NULL END,
    coalesce((p->>'voice_consent')::boolean, false),
    CASE WHEN coalesce((p->>'voice_consent')::boolean, false) THEN now() ELSE NULL END,
    nullif(p->>'profile_type', ''),
    nullif(p->>'pain_point', ''),
    v_session,
    nullif(p->>'utm_source', ''),
    nullif(p->>'utm_medium', ''),
    nullif(p->>'utm_campaign', ''),
    nullif(p->>'utm_content', ''),
    nullif(p->>'utm_term', ''),
    nullif(p->>'referrer', ''),
    nullif(p->>'landing_path', ''),
    nullif(p->>'gclid', ''),
    nullif(p->>'gbraid', ''),
    nullif(p->>'wbraid', ''),
    nullif(p->>'referring_domain', ''),
    nullif(p->>'registration_source', ''),
    p->'first_touch_json',
    p->'last_touch_json'
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.register_attendee(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_attendee(jsonb) TO anon, authenticated, service_role;

-- Optional post-registration learning interest (internal educational analysis only)
CREATE OR REPLACE FUNCTION public.record_learning_interest(
  p_registration_id uuid,
  p_interest text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_interest text := left(trim(coalesce(p_interest, '')), 200);
BEGIN
  IF p_registration_id IS NULL OR v_interest = '' THEN
    RETURN;
  END IF;

  UPDATE public.registrations
  SET learning_interest = v_interest
  WHERE id = p_registration_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_learning_interest(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_learning_interest(uuid, text) TO anon, authenticated, service_role;

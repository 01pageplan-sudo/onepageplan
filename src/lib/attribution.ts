/**
 * Persistent first-touch and last-touch advertising attribution.
 *
 * Captures UTM parameters, Google click identifiers (gclid, gbraid, wbraid),
 * OpenAI oppref cookie/param, landing page path, referring domain and derived
 * registration source. Survives navigation across sitelink pages, internal links,
 * modal opens, form submission and confirmation redirects.
 *
 * Never stores personal information (name, email, phone or financial details).
 * Never overwrites valid first-touch source data with empty or direct visits.
 */

export type AttributionTouch = {
  utm_source?: string | undefined;
  utm_medium?: string | undefined;
  utm_campaign?: string | undefined;
  utm_content?: string | undefined;
  utm_term?: string | undefined;
  gclid?: string | undefined;
  gbraid?: string | undefined;
  wbraid?: string | undefined;
  landing_path?: string | undefined;
  referring_domain?: string | undefined;
  registration_source?: string | undefined;
  captured_at?: string | undefined;
};

export type FullAttribution = {
  utm_source?: string | undefined;
  utm_medium?: string | undefined;
  utm_campaign?: string | undefined;
  utm_content?: string | undefined;
  utm_term?: string | undefined;
  gclid?: string | undefined;
  gbraid?: string | undefined;
  wbraid?: string | undefined;
  referrer?: string | undefined;
  referring_domain?: string | undefined;
  landing_path?: string | undefined;
  registration_source?: string | undefined;
  oppref?: string | undefined;
  first_touch?: AttributionTouch | undefined;
  last_touch?: AttributionTouch | undefined;
};

const FIRST_TOUCH_KEY = "opp_attr_first";
const LAST_TOUCH_KEY = "opp_attr_last";
const MAX_ATTRIBUTION_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30-day TTL avoids indefinite ad ID storage

function sanitizeValue(val: string | null | undefined, maxLen = 200): string | undefined {
  if (!val) return undefined;
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

function extractDomain(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    // Ignore self-referrals inside OnePagePlan
    if (host.includes("onepageplan.in") || host === "localhost" || host === "127.0.0.1") {
      return undefined;
    }
    return host.slice(0, 150);
  } catch {
    return undefined;
  }
}

function readStorage(key: string): AttributionTouch | undefined {
  if (typeof window === "undefined") return undefined;
  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      const raw = store.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as AttributionTouch;
      if (parsed && typeof parsed === "object") {
        if (parsed.captured_at) {
          const ageMs = Date.now() - new Date(parsed.captured_at).getTime();
          if (Number.isFinite(ageMs) && ageMs > MAX_ATTRIBUTION_AGE_MS) {
            try {
              store.removeItem(key);
            } catch {
              /* ignore */
            }
            continue;
          }
        }
        return parsed;
      }
    } catch {
      /* storage unavailable */
    }
  }
  return undefined;
}

function writeStorage(key: string, value: AttributionTouch) {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    /* ignore quota/privacy errors */
  }
  try {
    window.sessionStorage.setItem(key, serialized);
  } catch {
    /* ignore quota/privacy errors */
  }
}

export function deriveRegistrationSource(touch: AttributionTouch): string {
  const source = (touch.utm_source || "").toLowerCase();
  const medium = (touch.utm_medium || "").toLowerCase();

  if (touch.gclid || touch.gbraid || touch.wbraid) return "google_ads";
  if (source === "google" && (medium === "cpc" || medium === "ppc" || medium === "paid")) {
    return "google_ads";
  }
  if (source) {
    return medium ? `${source}_${medium}`.slice(0, 80) : source.slice(0, 80);
  }
  if (touch.referring_domain) {
    if (touch.referring_domain.includes("google.")) return "google_organic";
    if (touch.referring_domain.includes("bing.")) return "bing_organic";
    if (touch.referring_domain.includes("linkedin.")) return "linkedin_referral";
    if (
      touch.referring_domain.includes("facebook.") ||
      touch.referring_domain.includes("instagram.")
    ) {
      return "meta_referral";
    }
    return `ref_${touch.referring_domain}`.slice(0, 80);
  }
  return "direct";
}

function hasCampaignSignal(touch: AttributionTouch): boolean {
  return Boolean(
    touch.utm_source ||
    touch.utm_medium ||
    touch.utm_campaign ||
    touch.utm_content ||
    touch.utm_term ||
    touch.gclid ||
    touch.gbraid ||
    touch.wbraid ||
    touch.referring_domain,
  );
}

/** Strips any potential PII keys from landing path before saving. */
function safeLandingPath(): string {
  if (typeof window === "undefined") return "/";
  const pathname = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const allowed = new Set([
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "gclid",
    "gbraid",
    "wbraid",
    "oppref",
  ]);
  const kept = new URLSearchParams();
  params.forEach((value, key) => {
    if (allowed.has(key.toLowerCase())) kept.set(key, value.slice(0, 120));
  });
  const qs = kept.toString();
  return (qs ? `${pathname}?${qs}` : pathname).slice(0, 300);
}

function readOppref(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const params = new URLSearchParams(window.location.search);
  const fromQuery = sanitizeValue(params.get("oppref"), 300);
  if (fromQuery) return fromQuery;
  if (typeof document !== "undefined" && document.cookie) {
    const match = document.cookie.match(/(?:^|;\s*)__oppref=([^;]+)/);
    if (match && match[1]) {
      try {
        return sanitizeValue(decodeURIComponent(match[1]), 300);
      } catch {
        return sanitizeValue(match[1], 300);
      }
    }
  }
  return undefined;
}

/**
 * Captures attribution from the current URL / referrer and merges safely into
 * persistent first-touch and last-touch storage.
 */
export function captureAttribution(): FullAttribution {
  if (typeof window === "undefined") return {};

  const params = new URLSearchParams(window.location.search);
  const referringDomain = extractDomain(document.referrer);
  const current: AttributionTouch = {
    utm_source: sanitizeValue(params.get("utm_source")),
    utm_medium: sanitizeValue(params.get("utm_medium")),
    utm_campaign: sanitizeValue(params.get("utm_campaign")),
    utm_content: sanitizeValue(params.get("utm_content")),
    utm_term: sanitizeValue(params.get("utm_term")),
    gclid: sanitizeValue(params.get("gclid"), 250),
    gbraid: sanitizeValue(params.get("gbraid"), 250),
    wbraid: sanitizeValue(params.get("wbraid"), 250),
    landing_path: safeLandingPath(),
    referring_domain: referringDomain,
    captured_at: new Date().toISOString(),
  };
  current.registration_source = deriveRegistrationSource(current);

  const existingFirst = readStorage(FIRST_TOUCH_KEY);
  const existingLast = readStorage(LAST_TOUCH_KEY);
  const currentHasSignal = hasCampaignSignal(current);

  // First-touch: set once; upgrade only if existing first-touch was empty/direct and new touch has a real signal.
  let firstTouch = existingFirst;
  if (!firstTouch || (!hasCampaignSignal(firstTouch) && currentHasSignal)) {
    firstTouch = current;
    writeStorage(FIRST_TOUCH_KEY, firstTouch);
  }

  // Last-touch: update whenever current URL brings a campaign/referrer signal, or if none exists yet.
  let lastTouch = existingLast;
  if (!lastTouch || currentHasSignal) {
    lastTouch = current;
    writeStorage(LAST_TOUCH_KEY, lastTouch);
  }

  // Prefer last-touch campaign values if present, falling back to first-touch so we never drop valid attribution.
  const primary = hasCampaignSignal(lastTouch) ? lastTouch : firstTouch;
  const landingPath = firstTouch.landing_path || primary.landing_path;
  const regSource = primary.registration_source || deriveRegistrationSource(primary);

  return {
    utm_source: primary.utm_source || firstTouch.utm_source,
    utm_medium: primary.utm_medium || firstTouch.utm_medium,
    utm_campaign: primary.utm_campaign || firstTouch.utm_campaign,
    utm_content: primary.utm_content || firstTouch.utm_content,
    utm_term: primary.utm_term || firstTouch.utm_term,
    gclid: primary.gclid || firstTouch.gclid,
    gbraid: primary.gbraid || firstTouch.gbraid,
    wbraid: primary.wbraid || firstTouch.wbraid,
    referring_domain: primary.referring_domain || firstTouch.referring_domain,
    referrer: primary.referring_domain || firstTouch.referring_domain,
    landing_path: landingPath,
    registration_source: regSource,
    oppref: readOppref(),
    first_touch: firstTouch,
    last_touch: lastTouch,
  };
}

/**
 * Reads persisted attribution safely (captures current URL first if any).
 */
export function getAttribution(): FullAttribution {
  return captureAttribution();
}

/**
 * Classifies a registration record as Paid, Organic, or Direct for admin reporting.
 */
export function classifyChannel(record: {
  utm_source?: string | null | undefined;
  utm_medium?: string | null | undefined;
  gclid?: string | null | undefined;
  gbraid?: string | null | undefined;
  wbraid?: string | null | undefined;
  referring_domain?: string | null | undefined;
  registration_source?: string | null | undefined;
}): "paid" | "organic" | "direct" {
  if (record.gclid || record.gbraid || record.wbraid) return "paid";
  const medium = (record.utm_medium || "").toLowerCase();
  const source = (record.utm_source || "").toLowerCase();
  const regSource = (record.registration_source || "").toLowerCase();

  if (
    regSource === "google_ads" ||
    medium === "cpc" ||
    medium === "ppc" ||
    medium === "paid" ||
    medium === "paid_search" ||
    medium === "paid_social" ||
    medium === "display" ||
    medium.includes("ads") ||
    source.includes("ads")
  ) {
    return "paid";
  }

  if (source || medium || record.referring_domain || (regSource && regSource !== "direct")) {
    return "organic";
  }

  return "direct";
}

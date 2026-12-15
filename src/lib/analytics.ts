/**
 * Unified analytics helper for Google Ads conversion tracking, essential funnel
 * events, and optional (disabled-by-default) Meta Pixel.
 *
 * Feature flags (default false):
 * - VITE_GOOGLE_ADS_ENABLED=true    -> enables Google Ads tag (AW-18508823802) and conversion dispatch
 * - VITE_GTM_ENABLED=true           -> enables Google Tag Manager (GTM-NVQ57N42)
 * - VITE_META_ADS_ENABLED=true      -> enables Meta Pixel browser tracking
 * - VITE_CHATGPT_ADS_ENABLED=true   -> enables ChatGPT Ads browser pixel
 * - VITE_HOTJAR_ENABLED=true        -> enables Hotjar session recordings
 * - CHATGPT_ADS_ENABLED=true        -> enables server-side ChatGPT CAPI dispatch
 *
 * Note: Meta Pixel is completely separate from the Meta WhatsApp Cloud API.
 * Disabling VITE_META_ADS_ENABLED never affects WhatsApp messaging.
 */

import { GOOGLE_ADS_CONVERSION_SEND_TO } from "@/data/masterclass";

const STANDARD_EVENTS = new Set([
  "PageView",
  "ViewContent",
  "Lead",
  "CompleteRegistration",
  "Contact",
  "Subscribe",
  "InitiateCheckout",
  "Purchase",
]);

export const GOOGLE_ADS_ENABLED =
  ((import.meta.env["VITE_GOOGLE_ADS_ENABLED"] as string | undefined) ?? "").trim().toLowerCase() ===
  "true";
export const GTM_ENABLED =
  ((import.meta.env["VITE_GTM_ENABLED"] as string | undefined) ?? "").trim().toLowerCase() ===
  "true";
export const META_ADS_ENABLED =
  ((import.meta.env["VITE_META_ADS_ENABLED"] as string | undefined) ?? "").trim().toLowerCase() ===
  "true";
export const CHATGPT_ADS_ENABLED =
  ((import.meta.env["VITE_CHATGPT_ADS_ENABLED"] as string | undefined) ?? "")
    .trim()
    .toLowerCase() === "true";
export const HOTJAR_ENABLED =
  ((import.meta.env["VITE_HOTJAR_ENABLED"] as string | undefined) ?? "").trim().toLowerCase() ===
  "true";

const envPixelId = ((import.meta.env["VITE_META_PIXEL_ID"] as string | undefined) ?? "").trim();
export const META_PIXEL_ID = META_ADS_ENABLED
  ? !envPixelId || envPixelId === "1670593947760231"
    ? "1554288210064524"
    : envPixelId
  : "";

type Fbq = (...args: unknown[]) => void;
type GtagFn = (...args: unknown[]) => void;
type AnalyticsWin = Window & {
  fbq?: Fbq;
  gtag?: GtagFn;
  dataLayer?: unknown[];
  gtag_report_conversion?: (url?: string, transactionId?: string) => boolean;
};

/**
 * Essential funnel events only (kept separate from primary Google Ads conversion).
 */
export type SecondaryEventName =
  | "masterclass_page_view"
  | "registration_cta_click"
  | "registration_form_start"
  | "registration_form_error"
  | "registration_completed"
  | "add_to_calendar";

export type SafeEventParams = {
  page_path?: string;
  cta_location?: string;
  landing_page_variant?: "homepage" | "ads" | "sitelink" | "confirmation" | "blog";
  session_id?: string;
  content_id?: string;
  error_field?: string;
};

function getWin(): AnalyticsWin | null {
  if (typeof window === "undefined") return null;
  return window as AnalyticsWin;
}

function dispatchGtag(...args: unknown[]) {
  const win = getWin();
  if (!win) return;
  if (typeof win.gtag === "function") {
    win.gtag(...args);
    return;
  }
  win.dataLayer = win.dataLayer || [];
  win.dataLayer.push(args);
}

/** Fires to Meta Pixel ONLY when VITE_META_ADS_ENABLED=true. */
export function track(eventName: string, params?: Record<string, string | number | boolean>) {
  if (!META_ADS_ENABLED) return;
  try {
    const win = getWin();
    if (!win || typeof win.fbq !== "function") return;
    const method = STANDARD_EVENTS.has(eventName) ? "track" : "trackCustom";
    if (params) win.fbq(method, eventName, params);
    else win.fbq(method, eventName);
  } catch {
    /* analytics must never break the page */
  }
}

/**
 * Dispatches essential non-PII funnel events to dataLayer and gtag.
 * Kept strictly separate from the primary Google Ads conversion event.
 */
export function trackEvent(eventName: SecondaryEventName, params: SafeEventParams = {}) {
  try {
    const win = getWin();
    if (!win) return;

    const cleanParams: Record<string, string> = {};
    cleanParams["page_path"] = params.page_path ?? win.location.pathname;
    if (params.cta_location) cleanParams["cta_location"] = params.cta_location;
    if (params.landing_page_variant) {
      cleanParams["landing_page_variant"] = params.landing_page_variant;
    }
    if (params.session_id) cleanParams["session_id"] = params.session_id;
    if (params.content_id) cleanParams["content_id"] = params.content_id;
    if (params.error_field) cleanParams["error_field"] = params.error_field;

    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({
      event: eventName,
      ...cleanParams,
    });

    if (GOOGLE_ADS_ENABLED || GTM_ENABLED) {
      dispatchGtag("event", eventName, cleanParams);
    }
  } catch {
    /* analytics must never break the page */
  }
}

export function hasConversionFired(registrationId: string): boolean {
  const win = getWin();
  if (!win) return false;
  const keys = [`opp_gads_fired_${registrationId}`, `fired_${registrationId}`];
  for (const key of keys) {
    try {
      if (win.sessionStorage.getItem(key) === "1") return true;
    } catch {
      /* ignore */
    }
    try {
      if (win.localStorage.getItem(key) === "1") return true;
    } catch {
      /* ignore */
    }
  }
  return false;
}

function markConversionFired(registrationId: string) {
  const win = getWin();
  if (!win) return;
  const keys = [`opp_gads_fired_${registrationId}`, `fired_${registrationId}`];
  for (const key of keys) {
    try {
      win.sessionStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
    try {
      win.localStorage.setItem(key, "1");
    } catch {
      /* ignore */
    }
  }
}

/**
 * Fires the primary Google Ads registration conversion EXACTLY once per unique
 * non-personal registration ID, using transaction_id for deduplication.
 */
export function fireGoogleAdsConversionOnce(
  registrationId: string,
  callback?: () => void,
): boolean {
  const win = getWin();
  if (!win || !registrationId) return false;
  if (hasConversionFired(registrationId)) return false;

  markConversionFired(registrationId);

  if (!GOOGLE_ADS_ENABLED) {
    return true;
  }

  try {
    const payload: Record<string, unknown> = {
      send_to: GOOGLE_ADS_CONVERSION_SEND_TO,
      value: 1.0,
      currency: "INR",
      transaction_id: registrationId,
    };
    if (callback) payload["event_callback"] = callback;

    dispatchGtag("event", "conversion", payload);
    return true;
  } catch {
    return false;
  }
}

export type CredibilityDestination =
  "milanaire" | "linkedin" | "substack" | "milan_instagram" | "onepageplan_instagram";

export type CredibilityPlacement = "presenter" | "article_footer" | "site_footer";

export function trackOutboundCredibilityClick(
  destination: CredibilityDestination,
  placement: CredibilityPlacement,
) {
  const win = getWin();
  if (!win) return;
  try {
    const payload = { destination, placement };
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({
      event: "outbound_credibility_click",
      ...payload,
    });
    dispatchGtag("event", "outbound_credibility_click", payload);
    track("outbound_credibility_click", payload);
  } catch {
    /* analytics must never break the page */
  }
}

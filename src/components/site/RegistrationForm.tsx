import { useNavigate } from "@tanstack/react-router";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { REGISTRATION_COPY, WHATSAPP_CONSENT_VERSION } from "@/data/masterclass";
import { trackEvent } from "@/lib/analytics";
import { getAttribution, type FullAttribution } from "@/lib/attribution";
import { registerAttendee } from "@/lib/registration.functions";
import { formatSessionDayMonth, isThursdayPost830PMIST, sessionDateISO } from "@/lib/session";
import { cleanIndianMobile, isValidEmail, isValidIndianMobile } from "@/lib/validation";

type DeliveryPreference = "email_and_whatsapp" | "email_only";

type FieldErrors = {
  fullName?: string;
  email?: string;
  phone?: string;
  whatsappConfirm?: string;
};

export interface RegistrationFormProps {
  variant?: "modal" | "inline";
  landingPageVariant?: "homepage" | "ads" | "sitelink" | "confirmation" | "blog";
  ctaLocation?: string;
  onSuccess?: () => void;
}

export function RegistrationForm({
  variant = "modal",
  landingPageVariant = "homepage",
  ctaLocation = "modal",
  onSuccess,
}: RegistrationFormProps) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  // "Email and WhatsApp" is preselected as the preferred option,
  // but affirmative consent is NEVER assumed from the default alone.
  const [deliveryPreference, setDeliveryPreference] =
    useState<DeliveryPreference>("email_and_whatsapp");
  const [whatsappConfirmed, setWhatsappConfirmed] = useState(false);
  const [company, setCompany] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [attribution, setAttribution] = useState<FullAttribution>({});
  const [alreadyRegisteredNotice, setAlreadyRegisteredNotice] = useState(false);
  const [chipDate, setChipDate] = useState(() => formatSessionDayMonth());

  const submitGuardRef = useRef(false);
  const startedRef = useRef(false);

  useEffect(() => {
    setAttribution(getAttribution());
    setChipDate(formatSessionDayMonth());
  }, []);

  function markFormStarted() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("registration_form_start", {
      cta_location: ctaLocation,
      landing_page_variant: landingPageVariant,
      session_id: sessionDateISO(),
    });
  }

  function validateForm(): boolean {
    const next: FieldErrors = {};
    const wantsWhatsApp = deliveryPreference === "email_and_whatsapp";

    if (fullName.trim().length < 2) {
      next.fullName = "Please enter your full name.";
    }
    if (!isValidEmail(email)) {
      next.email = "Please enter a valid, active email address.";
    }

    const cleanPhone = cleanIndianMobile(phone);
    if (wantsWhatsApp) {
      if (!cleanPhone) {
        next.phone =
          "Enter your 10-digit mobile number for WhatsApp reminders, or select Email only.";
      } else if (!isValidIndianMobile(cleanPhone)) {
        next.phone = "Enter a valid 10-digit Indian mobile number (e.g. 9820012345).";
      }
      if (!whatsappConfirmed) {
        next.whatsappConfirm =
          "Please tick the box to confirm WhatsApp reminders, or choose Email only below.";
      }
    } else if (cleanPhone && !isValidIndianMobile(cleanPhone)) {
      next.phone = "Enter a valid 10-digit Indian mobile number, or leave blank for Email only.";
    }

    setErrors(next);
    const firstErrField = Object.keys(next)[0];
    if (firstErrField) {
      trackEvent("registration_form_error", {
        error_field: firstErrField,
        cta_location: ctaLocation,
        landing_page_variant: landingPageVariant,
      });
    }
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitGuardRef.current || submitting) return;

    setFormError("");
    if (!validateForm()) return;

    submitGuardRef.current = true;
    setSubmitting(true);

    const latestAttribution = getAttribution();
    const activeAttribution =
      Object.keys(latestAttribution).length > 0 ? latestAttribution : attribution;

    // Consent is recorded ONLY after explicit affirmative checkbox confirmation.
    const explicitWhatsAppConsent =
      deliveryPreference === "email_and_whatsapp" && whatsappConfirmed === true;

    try {
      const result = await registerAttendee({
        data: {
          full_name: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone10: explicitWhatsAppConsent ? cleanIndianMobile(phone) : cleanIndianMobile(phone),
          whatsapp_consent: explicitWhatsAppConsent,
          whatsapp_consent_source: explicitWhatsAppConsent ? ctaLocation : undefined,
          whatsapp_consent_version: explicitWhatsAppConsent ? WHATSAPP_CONSENT_VERSION : undefined,
          voice_consent: false,
          company,
          utm_source: activeAttribution.utm_source,
          utm_medium: activeAttribution.utm_medium,
          utm_campaign: activeAttribution.utm_campaign,
          utm_content: activeAttribution.utm_content,
          utm_term: activeAttribution.utm_term,
          gclid: activeAttribution.gclid,
          gbraid: activeAttribution.gbraid,
          wbraid: activeAttribution.wbraid,
          referrer: activeAttribution.referrer,
          referring_domain: activeAttribution.referring_domain,
          landing_path: activeAttribution.landing_path,
          registration_source: activeAttribution.registration_source,
          first_touch: activeAttribution.first_touch,
          last_touch: activeAttribution.last_touch,
          oppref: activeAttribution.oppref,
        },
      });

      if (result.ok) {
        try {
          if (result.registrationId) {
            window.sessionStorage.setItem("opp_registration_id", result.registrationId);
          }
          window.sessionStorage.setItem("opp_registration_email", email.trim().toLowerCase());
        } catch {
          /* storage blocked, registration still saved */
        }

        if (result.alreadyRegistered) {
          if (isThursdayPost830PMIST()) {
            onSuccess?.();
            navigate({
              to: "/room",
              search: { email: email.trim().toLowerCase() } as never,
            });
            return;
          }
          setAlreadyRegisteredNotice(true);
          return;
        }

        try {
          if (result.registrationId) {
            window.sessionStorage.setItem("opp_fresh_registration_id", result.registrationId);
          }
        } catch {
          /* ignore */
        }

        trackEvent("registration_completed", {
          cta_location: ctaLocation,
          landing_page_variant: landingPageVariant,
          session_id: sessionDateISO(),
        });

        onSuccess?.();
        navigate({
          to: "/confirmed",
          state: {
            registrationId: result.registrationId ?? undefined,
            isNewRegistration: true,
          } as never,
        });
        return;
      }

      trackEvent("registration_form_error", {
        error_field: "server",
        cta_location: ctaLocation,
        landing_page_variant: landingPageVariant,
      });
      setFormError(result.error ?? "Something went wrong on our side. Please try once more.");
    } catch {
      trackEvent("registration_form_error", {
        error_field: "network",
        cta_location: ctaLocation,
        landing_page_variant: landingPageVariant,
      });
      setFormError("We could not connect right now. Please try once more.");
    } finally {
      setSubmitting(false);
      submitGuardRef.current = false;
    }
  }

  if (alreadyRegisteredNotice) {
    return (
      <div className="py-4 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brass)]/15 text-[var(--brass)]">
          <Check size={24} />
        </div>
        <h2 className="font-display text-xl font-bold text-foreground">
          You are already registered
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Your seat is already saved for Thursday, {chipDate} at 9:00 PM IST. Joining details are
          sent to your registered email address (and WhatsApp if you confirmed WhatsApp reminders)
          before the session.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          The One-Page Money Reality Sheet link will be shared during the live session.
        </p>
        {onSuccess ? (
          <div className="mt-5">
            <Button
              type="button"
              onClick={onSuccess}
              className="w-full bg-primary text-primary-foreground"
            >
              Done
            </Button>
          </div>
        ) : null}
      </div>
    );
  }

  const idPrefix = variant === "inline" ? "reg_inline" : "reg_modal";
  const wantsWhatsApp = deliveryPreference === "email_and_whatsapp";

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
      {variant === "modal" ? (
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-foreground">
            {REGISTRATION_COPY.heading}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Next session: Thursday, {chipDate} at 9:00 PM IST • 90 minutes • Live online
          </p>
        </div>
      ) : null}

      <div className="space-y-3.5">
        <div>
          <Label htmlFor={`${idPrefix}_name`} className="text-sm font-medium text-foreground">
            Full name
          </Label>
          <Input
            id={`${idPrefix}_name`}
            name="full_name"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            placeholder="Your full name"
            value={fullName}
            onFocus={markFormStarted}
            onChange={(event) => {
              setFullName(event.target.value);
              if (errors.fullName) {
                setErrors((prev) => {
                  const { fullName: _removed, ...rest } = prev;
                  return rest;
                });
              }
            }}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? `${idPrefix}_name_err` : undefined}
            className="mt-1.5 h-11 bg-card text-base sm:text-sm"
            required
          />
          {errors.fullName ? (
            <p id={`${idPrefix}_name_err`} role="alert" className="mt-1 text-xs text-destructive">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div>
          <Label htmlFor={`${idPrefix}_email`} className="text-sm font-medium text-foreground">
            Email address
          </Label>
          <Input
            id={`${idPrefix}_email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            enterKeyHint="next"
            placeholder="you@example.com"
            value={email}
            onFocus={markFormStarted}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) {
                setErrors((prev) => {
                  const { email: _removed, ...rest } = prev;
                  return rest;
                });
              }
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${idPrefix}_email_err` : undefined}
            className="mt-1.5 h-11 bg-card text-base sm:text-sm"
            required
          />
          {errors.email ? (
            <p id={`${idPrefix}_email_err`} role="alert" className="mt-1 text-xs text-destructive">
              {errors.email}
            </p>
          ) : null}
        </div>

        {/* Communication Preference */}
        <fieldset className="space-y-2 pt-1">
          <legend className="text-sm font-medium text-foreground">
            {REGISTRATION_COPY.deliveryHeading}
          </legend>
          <div className="grid gap-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                wantsWhatsApp
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-[var(--brass)]/60"
              }`}
            >
              <input
                type="radio"
                name={`${idPrefix}_delivery`}
                value="email_and_whatsapp"
                checked={wantsWhatsApp}
                onChange={() => {
                  markFormStarted();
                  setDeliveryPreference("email_and_whatsapp");
                }}
                className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
              />
              <span className="leading-snug">
                <span className="block text-sm font-semibold text-foreground">
                  {REGISTRATION_COPY.optionEmailAndWhatsApp}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {REGISTRATION_COPY.optionEmailAndWhatsAppHint}
                </span>
              </span>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                !wantsWhatsApp
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-[var(--brass)]/60"
              }`}
            >
              <input
                type="radio"
                name={`${idPrefix}_delivery`}
                value="email_only"
                checked={!wantsWhatsApp}
                onChange={() => {
                  markFormStarted();
                  setDeliveryPreference("email_only");
                  setWhatsappConfirmed(false);
                  setErrors((prev) => {
                    const { phone: _p, whatsappConfirm: _w, ...rest } = prev;
                    return rest;
                  });
                }}
                className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
              />
              <span className="leading-snug">
                <span className="block text-sm font-semibold text-foreground">
                  {REGISTRATION_COPY.optionEmailOnly}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {REGISTRATION_COPY.optionEmailOnlyHint}
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        {wantsWhatsApp ? (
          <div className="space-y-3 rounded-lg border border-[var(--brass)]/40 bg-muted/25 p-3.5">
            <div>
              <Label htmlFor={`${idPrefix}_phone`} className="text-sm font-medium text-foreground">
                WhatsApp mobile number
              </Label>
              <div
                className={`mt-1.5 flex h-11 items-center overflow-hidden rounded-md border bg-card focus-within:ring-2 focus-within:ring-[var(--ring)] focus-within:ring-offset-1 ${
                  errors.phone ? "border-destructive" : "border-input"
                }`}
              >
                <span className="flex h-full items-center border-r border-input bg-muted/40 px-3 text-sm font-medium text-muted-foreground">
                  +91
                </span>
                <input
                  id={`${idPrefix}_phone`}
                  name="phone"
                  inputMode="numeric"
                  type="tel"
                  enterKeyHint="done"
                  autoComplete="tel-national"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onFocus={markFormStarted}
                  onChange={(event) => {
                    let val = event.target.value.replace(/\D/g, "");
                    if (val.startsWith("91") && val.length > 10) {
                      val = val.slice(2);
                    }
                    val = val.replace(/^0+/, "").slice(0, 10);
                    setPhone(val);
                    if (errors.phone) {
                      setErrors((prev) => {
                        const { phone: _removed, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? `${idPrefix}_phone_err` : undefined}
                  className="h-full w-full bg-transparent px-3 text-base outline-none sm:text-sm"
                  required
                />
              </div>
              {errors.phone ? (
                <p
                  id={`${idPrefix}_phone_err`}
                  role="alert"
                  className="mt-1 text-xs text-destructive"
                >
                  {errors.phone}
                </p>
              ) : null}
            </div>

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-foreground">
                <Checkbox
                  id={`${idPrefix}_whatsapp_consent`}
                  checked={whatsappConfirmed}
                  onCheckedChange={(value) => {
                    const checked = value === true;
                    setWhatsappConfirmed(checked);
                    if (checked && errors.whatsappConfirm) {
                      setErrors((prev) => {
                        const { whatsappConfirm: _w, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  className="mt-0.5 shrink-0"
                />
                <span>{REGISTRATION_COPY.whatsappConsentLabel}</span>
              </label>
              <p className="mt-1.5 pl-6 text-[11px] text-muted-foreground">
                {REGISTRATION_COPY.whatsappOptOutNote}
              </p>
              {errors.whatsappConfirm ? (
                <div className="mt-2 space-y-1.5">
                  <p role="alert" className="text-xs text-destructive">
                    {errors.whatsappConfirm}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDeliveryPreference("email_only");
                      setWhatsappConfirmed(false);
                      setErrors((prev) => {
                        const { phone: _p, whatsappConfirm: _w, ...rest } = prev;
                        return rest;
                      });
                    }}
                    className="text-xs font-semibold text-primary underline underline-offset-4 hover:text-[var(--highlight)]"
                  >
                    Switch to Email only
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Honeypot anti-spam field */}
        <input
          type="text"
          name="opp_ref_code"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          className="pointer-events-none absolute h-0 w-0 opacity-0"
        />
      </div>

      {formError ? (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {formError}
        </p>
      ) : null}

      <div className="space-y-2 pt-1">
        <Button
          type="submit"
          disabled={submitting}
          size="lg"
          className="h-12 w-full bg-primary text-base font-semibold text-primary-foreground transition-colors hover:bg-[var(--highlight)]"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {REGISTRATION_COPY.submittingLabel}
            </span>
          ) : (
            REGISTRATION_COPY.submitLabel
          )}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {REGISTRATION_COPY.supportingText}
        </p>
        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span>{REGISTRATION_COPY.privacyNote}</span>
        </p>
      </div>
    </form>
  );
}

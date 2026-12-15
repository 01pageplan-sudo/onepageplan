import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { Calendar, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { AskQuestion } from "@/components/site/AskQuestion";
import { Footer } from "@/components/site/Footer";
import { Wordmark } from "@/components/site/Header";
import { VideoEmbed } from "@/components/site/VideoEmbed";
import { LEARNING_INTEREST_QUESTION } from "@/data/masterclass";
import {
  CHATGPT_ADS_ENABLED,
  META_ADS_ENABLED,
  fireGoogleAdsConversionOnce,
  track,
  trackEvent,
} from "@/lib/analytics";
import { getSessionCalendar } from "@/lib/calendar";
import { submitLearningInterest } from "@/lib/registration.functions";
import { formatSessionDayMonth, sessionDateISO } from "@/lib/session";

const TITLE = "You're Registered | The Money Reality Masterclass | OnePagePlan";
const DESCRIPTION =
  "You're registered for The Money Reality Masterclass. Add the session to your calendar and prepare your questions for the live session.";

export const Route = createFileRoute("/confirmed")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ConfirmedPage,
});

/**
 * Fires conversion events EXACTLY ONCE for a freshly completed backend registration.
 * Direct visits to /confirmed, duplicate submissions, and page refreshes NEVER fire.
 */
function useTrackNewRegistrationOnce(freshRegistrationId: string | undefined) {
  useEffect(() => {
    if (!freshRegistrationId) return;

    try {
      const storedFresh = window.sessionStorage.getItem("opp_fresh_registration_id");
      if (storedFresh === freshRegistrationId) {
        window.sessionStorage.removeItem("opp_fresh_registration_id");
      }
    } catch {
      /* ignore */
    }

    // Primary Google Ads conversion (passes registrationId as transaction_id)
    const fired = fireGoogleAdsConversionOnce(freshRegistrationId);
    if (!fired) return;

    try {
      const win = window as unknown as {
        gtag_report_conversion?: (url?: string) => boolean;
      };
      win.gtag_report_conversion = (url?: string) => {
        fireGoogleAdsConversionOnce(freshRegistrationId, () => {
          if (typeof url !== "undefined") window.location.href = url;
        });
        return false;
      };
    } catch {
      /* ignore */
    }

    // Meta Ads conversion fires ONLY when explicitly enabled
    if (META_ADS_ENABLED) {
      track("CompleteRegistration", { content_name: "money_reality_masterclass" });
      track("Lead");
    }

    // ChatGPT Ads browser pixel fires ONLY when explicitly enabled
    if (CHATGPT_ADS_ENABLED) {
      try {
        const win = window as unknown as { oaiq?: (...args: unknown[]) => void };
        if (typeof win.oaiq === "function") {
          win.oaiq(
            "measure",
            "registration_completed",
            { type: "customer_action" },
            { event_id: freshRegistrationId },
          );
        }
      } catch {
        /* pixel error tolerated */
      }
    }
  }, [freshRegistrationId]);
}

function OptionalLearningInterestCard({ registrationId }: { registrationId: string | undefined }) {
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "skipped">("idle");

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("opp_learning_interest_done") === "1") {
        setStatus("saved");
      }
    } catch {
      /* ignore */
    }
  }, []);

  async function saveChoice() {
    if (!selected || status === "saving") return;
    setStatus("saving");
    try {
      // Stored strictly internally against the registration; NEVER sent to any ad platform.
      await submitLearningInterest({
        data: {
          interest: selected,
          registration_id: registrationId ?? null,
        },
      });
      try {
        window.sessionStorage.setItem("opp_learning_interest_done", "1");
      } catch {
        /* ignore */
      }
      setStatus("saved");
    } catch {
      setStatus("saved");
    }
  }

  function handleSkip() {
    try {
      window.sessionStorage.setItem("opp_learning_interest_done", "1");
    } catch {
      /* ignore */
    }
    setStatus("skipped");
  }

  if (status === "skipped") return null;

  return (
    <section
      aria-label="Optional pre-session learning preference"
      className="rounded-xl border border-border bg-card p-6 shadow-xs"
    >
      <p className="label-caps text-[11px] text-[var(--brass)]">Optional Quick Question</p>
      <h2 className="mt-2 font-display text-lg font-bold text-foreground sm:text-xl">
        {LEARNING_INTEREST_QUESTION.question}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {LEARNING_INTEREST_QUESTION.helper}
      </p>

      {status === "saved" ? (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3.5 text-sm font-medium text-primary">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{LEARNING_INTEREST_QUESTION.savedMessage}</span>
        </div>
      ) : (
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void saveChoice();
          }}
        >
          <fieldset className="grid gap-2.5 sm:grid-cols-2">
            <legend className="sr-only">{LEARNING_INTEREST_QUESTION.question}</legend>
            {LEARNING_INTEREST_QUESTION.options.map((option) => {
              const active = selected === option;
              return (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-sm transition-colors ${
                    active
                      ? "border-primary bg-primary/5 font-medium text-foreground"
                      : "border-border bg-background text-foreground hover:border-[var(--brass)]/70"
                  }`}
                >
                  <input
                    type="radio"
                    name="learning_interest"
                    value={option}
                    checked={active}
                    onChange={() => setSelected(option)}
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={!selected || status === "saving"}
              className="bg-primary text-primary-foreground hover:bg-[var(--highlight)]"
            >
              {status === "saving" ? "Saving..." : LEARNING_INTEREST_QUESTION.submitLabel}
            </Button>
            <Button type="button" variant="ghost" onClick={handleSkip}>
              {LEARNING_INTEREST_QUESTION.skipLabel}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

function ConfirmedPage() {
  const webinarUrl = (import.meta.env["VITE_WEBINAR_URL"] as string | undefined) ?? "";
  const prepVideo = import.meta.env["VITE_PREP_VIDEO_URL"] as string | undefined;
  const groupUrl = import.meta.env["VITE_WHATSAPP_GROUP_URL"] as string | undefined;

  const routerState = useRouterState({
    select: (state) =>
      state.location.state as unknown as {
        registrationId?: string;
        isNewRegistration?: boolean;
      },
  });

  const [registrationId, setRegistrationId] = useState<string | undefined>(
    routerState?.registrationId,
  );
  const [freshRegistrationId, setFreshRegistrationId] = useState<string | undefined>(
    routerState?.isNewRegistration ? routerState?.registrationId : undefined,
  );
  const [googleUrl, setGoogleUrl] = useState("");
  const [chipDate, setChipDate] = useState(() => formatSessionDayMonth());

  useEffect(() => {
    setGoogleUrl(getSessionCalendar(webinarUrl).googleUrl);
    setChipDate(formatSessionDayMonth());

    try {
      if (!registrationId) {
        const storedId = window.sessionStorage.getItem("opp_registration_id");
        if (storedId) setRegistrationId(storedId);
      }
      if (!freshRegistrationId) {
        const storedFresh = window.sessionStorage.getItem("opp_fresh_registration_id");
        if (storedFresh) setFreshRegistrationId(storedFresh);
      }
    } catch {
      /* storage blocked */
    }
  }, [webinarUrl, registrationId, freshRegistrationId]);

  useTrackNewRegistrationOnce(freshRegistrationId);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <Wordmark />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:py-12">
        <div>
          <span className="label-caps inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
            <CheckCircle2 size={13} />
            <span>Seat Reserved</span>
          </span>
          <h1 className="mt-3 font-display text-[clamp(1.75rem,5vw,2.6rem)] font-bold leading-tight text-foreground">
            You&apos;re registered for The Money Reality Masterclass
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Your seat is saved for{" "}
            <strong className="text-foreground">Thursday, {chipDate} at 9:00 PM IST</strong>. Bring
            a pen and a question about how your money decisions fit together. We use a fictional
            household example, so you do not need to share personal documents or account details.
          </p>
        </div>

        {/* Step 1: Confirmation & Calendar */}
        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <p className="label-caps font-semibold text-[var(--brass)]">
            Step 1. Confirmation &amp; Calendar
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your joining details are sent to your registered email address, and to WhatsApp if you
            selected and confirmed WhatsApp reminders. Milan will share the exclusive link for the
            One-Page Money Reality Sheet during the live session.
          </p>

          <div className="mt-5 border-t border-border pt-5">
            <h2 className="font-display text-base font-bold text-foreground">
              Add it to your calendar
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              90 minutes live online • Thursday, {chipDate} at 9:00 PM IST.
            </p>
            <Button
              asChild
              variant="outline"
              className="mt-4 h-11 w-full border-border bg-background text-primary hover:bg-[var(--muted)] sm:w-auto"
            >
              <a
                href={googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("add_to_calendar", {
                    cta_location: "confirmation_page",
                    landing_page_variant: "confirmation",
                    session_id: sessionDateISO(),
                  })
                }
              >
                <Calendar size={16} className="mr-2" />
                Add to Google Calendar
              </a>
            </Button>
          </div>
        </section>

        {/* Optional Post-Registration Single-Choice Question */}
        <OptionalLearningInterestCard registrationId={registrationId} />

        {/* Existing Pre-Work Question Form (preserved) */}
        <AskQuestion />

        {groupUrl ? (
          <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
            <p className="label-caps font-semibold text-[var(--brass)]">Optional Community</p>
            <h2 className="mt-2 font-display text-lg font-bold text-foreground">
              Join the WhatsApp group
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• Reminders before the session starts.</li>
              <li>• Educational notes sent directly to you.</li>
              <li>• A place to ask a question before Thursday.</li>
            </ul>
            <Button asChild variant="outline" className="mt-5">
              <a href={groupUrl} target="_blank" rel="noopener noreferrer">
                Join the group →
              </a>
            </Button>
          </section>
        ) : null}

        {prepVideo ? (
          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              Two minutes before Thursday
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              A short note on how to get the most out of the session.
            </p>
            <div className="mt-4">
              <VideoEmbed url={prepVideo} title="Two minutes before Thursday" />
            </div>
          </section>
        ) : null}
      </main>

      <Footer variant="minimal" />
    </div>
  );
}

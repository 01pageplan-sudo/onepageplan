import { createFileRoute } from "@tanstack/react-router";
import { Calendar, CheckCircle2, Globe, Timer } from "lucide-react";
import { useEffect, useState } from "react";

import { RegistrationForm } from "@/components/site/RegistrationForm";
import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import { SITE_URL } from "@/data/masterclass";
import { formatSessionDayMonth } from "@/lib/session";

const TITLE = "Reserve Your Free Seat | Money Reality Masterclass | OnePagePlan";
const DESCRIPTION =
  "Register for the next free 90-minute live Money Reality Masterclass with Milan Dodhia and receive instant confirmation by email or WhatsApp.";
const CANONICAL = `${SITE_URL}/masterclass/register`;

export const Route = createFileRoute("/masterclass/register")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const [chipDate, setChipDate] = useState(() => formatSessionDayMonth());

  useEffect(() => {
    setChipDate(formatSessionDayMonth());
  }, []);

  return (
    <SubpageShell
      crumbs={[
        { label: "Home", to: "/" },
        { label: "Masterclass", to: "/masterclass" },
        { label: "Register" },
      ]}
      headerVariant="minimal"
      footerVariant="minimal"
      showHeaderCta={false}
      showStickyBar={false}
    >
      <section className="mx-auto max-w-4xl px-4 py-4 sm:py-8">
        <div className="grid gap-8 md:grid-cols-[1.05fr_1fr] md:items-start">
          <div className="space-y-5">
            <p className="label-caps text-xs text-[var(--brass)]">Free Live Registration</p>
            <h1 className="font-display text-[clamp(1.85rem,4.5vw,2.75rem)] font-bold leading-tight text-foreground">
              Reserve Your Free Seat
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              Join Milan Dodhia live for the Money Reality Masterclass. Learn a simple DIY approach
              to organising your household income, expenses, EMIs, SIPs, insurance and future goals.
            </p>

            <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--brass)]/60 bg-[var(--brass)]/10 px-3 py-1.5 font-semibold text-foreground">
                <Calendar size={14} className="text-[var(--brass)]" />
                Thursday, {chipDate} at 9:00 PM IST
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-medium">
                <Timer size={14} className="text-[var(--brass)]" />
                90 minutes
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-medium">
                <Globe size={14} className="text-[var(--brass)]" />
                Live online (English)
              </span>
            </div>

            <ul className="space-y-2.5 pt-2 text-sm text-foreground">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />
                <span>Instant confirmation and Google Calendar link</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />
                <span>One-Page Money Reality Sheet link shared during the live session</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />
                <span>Live interactive Q&amp;A with Milan Dodhia</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />
                <span>Financial education only. No stock tips or product pitches</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <RegistrationForm
              variant="inline"
              landingPageVariant="ads"
              ctaLocation="register_page_inline"
            />
          </div>
        </div>
      </section>
    </SubpageShell>
  );
}

import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  FileSpreadsheet,
  Globe,
  HelpCircle,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { MilanPortrait } from "@/components/site/BrandImage";
import { CountdownCard } from "@/components/site/Countdown";
import { useRegistration } from "@/components/site/registration-context";
import {
  CONTACT,
  EARLY_CREDIBILITY,
  FAQ_ITEMS,
  FINAL_CTA_CONTENT,
  HERO_CONTENT,
  LEARNING_OUTCOMES,
  PRESENTER_DETAIL,
  PROBLEM_SECTION,
  SESSION_DETAILS,
  WHO_SHOULD_ATTEND,
  WORKSHEET_CONTENT,
} from "@/data/masterclass";
import { trackOutboundCredibilityClick } from "@/lib/analytics";
import { formatSessionDayMonth } from "@/lib/session";

export function SectionRule() {
  return <div className="mx-auto h-px max-w-4xl bg-[var(--brass)]/25" />;
}

export function HeroSection() {
  const [chipDate, setChipDate] = useState(() => formatSessionDayMonth());
  const { open } = useRegistration();

  useEffect(() => {
    setChipDate(formatSessionDayMonth());
  }, []);

  return (
    <section className="mx-auto max-w-4xl px-4 pt-6 pb-12 sm:pt-12 sm:pb-16">
      <div className="flex justify-center">
        <span className="label-caps inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--brass)] bg-[var(--brass)]/10 px-3.5 py-1.5 text-center text-[11px] font-semibold text-[#7d5a20] sm:text-xs">
          <Sparkles size={13} className="shrink-0 text-[var(--brass)]" />
          <span>{HERO_CONTENT.topLabel}</span>
        </span>
      </div>

      <h1 className="mx-auto mt-5 max-w-4xl text-center font-display text-[clamp(1.7rem,4.6vw,3.25rem)] font-bold leading-[1.12] tracking-tight text-foreground sm:mt-6">
        <span className="block">
          You earn. You save.{" "}
          <span className="whitespace-nowrap">You invest.</span>
        </span>
        <span className="mt-1.5 block text-primary underline decoration-[var(--brass)]/55 decoration-2 underline-offset-4 sm:underline-offset-8 text-balance">
          {HERO_CONTENT.headlineLine2}
        </span>
      </h1>

      <div className="mx-auto mt-5 max-w-2xl space-y-2.5 text-center text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
        <p>{HERO_CONTENT.supportingParagraph1}</p>
        <p>{HERO_CONTENT.supportingParagraph2}</p>
        <p className="font-medium text-foreground">{HERO_CONTENT.secondaryLine}</p>
      </div>

      {/* Dynamic session date, timing & host summary */}
      <div className="mx-auto mt-6 flex flex-wrap items-center justify-center gap-2 text-xs sm:mt-7 sm:gap-2.5 sm:text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--brass)]/60 bg-[var(--brass)]/10 px-3 py-1.5 font-semibold text-foreground">
          <Calendar size={14} className="shrink-0 text-[var(--brass)]" />
          <span>Thursday, {chipDate} at 9:00 PM IST</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-medium text-foreground">
          <Timer size={14} className="shrink-0 text-[var(--brass)]" />
          {HERO_CONTENT.metaBadges.duration}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-medium text-foreground">
          <Globe size={14} className="shrink-0 text-[var(--brass)]" />
          {HERO_CONTENT.metaBadges.format}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-medium text-foreground">
          {HERO_CONTENT.metaBadges.language}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-medium text-foreground">
          <MessageSquare size={14} className="shrink-0 text-[var(--brass)]" />
          {HERO_CONTENT.metaBadges.qa}
        </span>
      </div>

      {/* Prominent Primary CTA */}
      <div className="mx-auto mt-7 flex max-w-md flex-col items-center gap-2.5 sm:mt-8">
        <Button
          onClick={() => open("hero")}
          size="lg"
          className="h-13 w-full bg-primary text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-[var(--highlight)] sm:text-lg"
        >
          {HERO_CONTENT.primaryCta}
        </Button>
        <p className="text-center text-xs text-muted-foreground sm:text-sm">
          {HERO_CONTENT.ctaSupportText}
        </p>
      </div>

      <p className="mt-5 text-center text-xs font-medium text-muted-foreground sm:text-sm">
        {HERO_CONTENT.hostLine}
      </p>
    </section>
  );
}

export function EarlyCredibilitySection() {
  return (
    <section aria-label="Educator introduction" className="mx-auto max-w-4xl px-4 py-10 sm:py-12">
      <div className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-start sm:gap-7 sm:p-7">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-[var(--brass)]/40 bg-muted sm:h-28 sm:w-28">
          <MilanPortrait
            alt="Milan Dodhia, Founder of OnePagePlan.in and Financial Educator"
            sizes="112px"
            priority
            className="h-full w-full object-cover object-top"
          />
        </div>
        <div className="space-y-2.5 text-center sm:text-left">
          <div>
            <p className="font-display text-lg font-bold text-foreground sm:text-xl">
              {EARLY_CREDIBILITY.name}
            </p>
            <p className="text-sm font-medium text-primary">
              {EARLY_CREDIBILITY.role} • {EARLY_CREDIBILITY.subtitle}
            </p>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {EARLY_CREDIBILITY.copy1}
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {EARLY_CREDIBILITY.copy2}
          </p>
          <div className="pt-1">
            <a
              href="#meet-the-presenter"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline underline-offset-4 transition-colors hover:text-[var(--highlight)]"
            >
              <span>{EARLY_CREDIBILITY.linkText}</span>
              <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProblemSection() {
  const { open } = useRegistration();

  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="label-caps text-xs text-[var(--brass)]">Why Financial Literacy Matters</p>
        <h2 className="mt-2 font-display text-2xl font-bold leading-snug text-foreground sm:text-3xl">
          <span className="block">{PROBLEM_SECTION.headingLine1}</span>
          <span className="mt-0.5 block text-primary">{PROBLEM_SECTION.headingLine2}</span>
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {PROBLEM_SECTION.supportingCopy}
        </p>
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {PROBLEM_SECTION.situations.map((situation, index) => (
          <li
            key={situation}
            className={`flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-xs ${
              index === PROBLEM_SECTION.situations.length - 1 ? "sm:col-span-2" : ""
            }`}
          >
            <CheckCircle2
              size={18}
              className="mt-0.5 shrink-0 text-[var(--brass)]"
              aria-hidden="true"
            />
            <span className="text-sm leading-relaxed text-foreground sm:text-[15px]">
              {situation}
            </span>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-8 max-w-2xl space-y-5 text-center">
        <p className="text-base font-medium leading-relaxed text-foreground">
          {PROBLEM_SECTION.closingStatement}
        </p>
        <Button
          onClick={() => open("problem_section")}
          size="lg"
          className="h-12 w-full bg-primary px-8 text-base font-semibold text-primary-foreground transition-colors hover:bg-[var(--highlight)] sm:w-auto"
        >
          {PROBLEM_SECTION.cta}
        </Button>
      </div>
    </section>
  );
}

/**
 * Simplified illustrative preview only.
 * Does NOT reproduce the usable worksheet fields or offer a public download.
 */
export function WorksheetPreviewCard() {
  return (
    <div className="overflow-hidden rounded-2xl border-2 border-foreground/15 bg-card shadow-sm">
      <div className="flex flex-col gap-1 border-b border-border bg-muted/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <p className="label-caps text-[10px] text-[#7d5a20]">
            OnePagePlan.in • {WORKSHEET_CONTENT.sampleNotice}
          </p>
          <p className="font-display text-base font-bold text-foreground">
            One-Page Money Reality Sheet
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-[var(--brass)]/60 bg-background px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
          {WORKSHEET_CONTENT.highlight}
        </span>
      </div>

      <div className="grid gap-px bg-border sm:grid-cols-2">
        {WORKSHEET_CONTENT.previewPillars.map((pillar) => (
          <div key={pillar.label} className="bg-card p-4 sm:p-5">
            <p className="font-display text-sm font-bold text-foreground">{pillar.label}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {pillar.summary}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground sm:px-5">
        {WORKSHEET_CONTENT.privacyNote}
      </div>
    </div>
  );
}

export function WorksheetPreviewSection({ showRegisterCta = true }: { showRegisterCta?: boolean }) {
  const { open } = useRegistration();

  return (
    <section id="worksheet" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:py-16">
      <div className="max-w-2xl">
        <p className="label-caps text-xs text-[var(--brass)]">{WORKSHEET_CONTENT.kicker}</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
          {WORKSHEET_CONTENT.heading}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {WORKSHEET_CONTENT.supportingCopy1}
        </p>
        <p className="mt-2 text-base leading-relaxed text-muted-foreground">
          {WORKSHEET_CONTENT.supportingCopy2}
        </p>
      </div>

      <div className="mt-8">
        <WorksheetPreviewCard />
      </div>

      <div className="mt-6 rounded-xl border border-[var(--brass)]/40 bg-[var(--brass)]/5 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="space-y-1">
          <p className="label-caps text-[11px] text-[#7d5a20]">{WORKSHEET_CONTENT.highlight}</p>
          <p className="font-display text-lg font-bold text-foreground">
            One-Page Money Reality Sheet
          </p>
          <p className="text-sm text-muted-foreground">
            Milan shares the exclusive access link during the live Masterclass and walks through how
            to use it.
          </p>
        </div>

        {showRegisterCta ? (
          <div className="mt-4 sm:mt-0 sm:shrink-0">
            <Button
              onClick={() => open("worksheet_section")}
              size="lg"
              className="h-11 w-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-[var(--highlight)] sm:w-auto sm:text-base"
            >
              {WORKSHEET_CONTENT.cta}
            </Button>
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        {WORKSHEET_CONTENT.upgradeNote}
      </p>
    </section>
  );
}

const OUTCOME_ICONS = [Wallet, Layers, HelpCircle, FileSpreadsheet, Target, Compass];

export function LearningOutcomesSection() {
  const { open } = useRegistration();

  return (
    <section
      id="what-you-will-learn"
      className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:py-16"
    >
      <div className="max-w-2xl">
        <p className="label-caps text-xs text-[var(--brass)]">Session Curriculum</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
          {LEARNING_OUTCOMES.heading}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {LEARNING_OUTCOMES.intro}
        </p>
      </div>

      <ol className="mt-8 divide-y divide-border rounded-2xl border border-border bg-card">
        {LEARNING_OUTCOMES.items.map((item, idx) => {
          const Icon = OUTCOME_ICONS[idx] ?? Compass;
          return (
            <li
              key={item.number}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6"
            >
              <div className="flex items-center gap-3 sm:shrink-0">
                <span className="inline-flex h-9 w-11 items-center justify-center rounded-lg border border-[var(--brass)]/40 bg-[var(--brass)]/10 font-display text-sm font-bold text-primary">
                  {item.number}
                </span>
                <Icon size={18} className="text-[var(--brass)] sm:hidden" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-bold text-foreground sm:text-lg">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {item.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-sm text-muted-foreground">{LEARNING_OUTCOMES.disclaimer}</p>

      <div className="mt-8 text-center">
        <Button
          onClick={() => open("learning_outcomes")}
          size="lg"
          className="h-12 w-full bg-primary px-8 text-base font-semibold text-primary-foreground transition-colors hover:bg-[var(--highlight)] sm:w-auto"
        >
          {HERO_CONTENT.primaryCta}
        </Button>
      </div>
    </section>
  );
}

export function WhoShouldAttendSection() {
  const { open } = useRegistration();

  return (
    <section id="who-should-attend" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:py-16">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5">
          <Users size={20} className="text-[var(--brass)]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            {WHO_SHOULD_ATTEND.heading}
          </h2>
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {WHO_SHOULD_ATTEND.audiences.map((audience) => (
            <li key={audience} className="flex items-start gap-2.5 text-sm sm:text-[15px]">
              <Check size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="leading-relaxed text-foreground">{audience}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 rounded-xl border border-border bg-muted/50 p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                {WHO_SHOULD_ATTEND.clarificationTitle}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {WHO_SHOULD_ATTEND.clarification}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7">
          <Button
            onClick={() => open("who_should_attend")}
            size="lg"
            className="h-12 w-full bg-primary px-8 text-base font-semibold text-primary-foreground transition-colors hover:bg-[var(--highlight)] sm:w-auto"
          >
            {WHO_SHOULD_ATTEND.cta}
          </Button>
        </div>
      </div>
    </section>
  );
}

export function PresenterDetailSection({
  showAdvisoryLink = true,
}: {
  showAdvisoryLink?: boolean;
}) {
  return (
    <section id="meet-the-presenter" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:py-16">
      <div className="grid gap-8 md:grid-cols-[260px_1fr] md:items-start">
        <div className="flex flex-col items-center text-center">
          <div className="w-52 overflow-hidden rounded-2xl border border-border bg-muted shadow-xs sm:w-60 md:w-full">
            <MilanPortrait
              alt="Milan Dodhia, Founder of OnePagePlan.in and Financial Educator"
              sizes="(max-width: 768px) 240px, 260px"
            />
          </div>
          <p className="mt-3 text-sm font-medium text-foreground">{PRESENTER_DETAIL.name}</p>
          <p className="text-xs text-muted-foreground">{PRESENTER_DETAIL.subtitle}</p>
        </div>

        <div>
          <p className="label-caps text-xs text-[var(--brass)]">{PRESENTER_DETAIL.heading}</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
            {PRESENTER_DETAIL.name}
          </h2>
          <p className="mt-1 text-sm font-semibold text-primary">
            {PRESENTER_DETAIL.role} • {PRESENTER_DETAIL.subtitle}
          </p>

          <div className="mt-5 space-y-3.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {PRESENTER_DETAIL.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {/* Verified background items (accurate scope, no participant counters, no SEBI badge) */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {PRESENTER_DETAIL.verifiedBackground.map((item) => (
              <div key={item.label} className="rounded-lg border border-border bg-card p-3.5">
                <p className="font-display text-base font-bold text-foreground">{item.value}</p>
                <p className="mt-1 text-xs leading-snug text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>

          {showAdvisoryLink ? (
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <a
                href={CONTACT.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect with Milan Dodhia on LinkedIn (opens in a new tab)"
                onClick={() => trackOutboundCredibilityClick("linkedin", "presenter")}
                className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-[var(--highlight)]"
              >
                Connect on LinkedIn →
              </a>
              <a
                href={CONTACT.milanaireUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Professional background at Milanaire.me (separate investment advisory practice, opens in a new tab)"
                onClick={() => trackOutboundCredibilityClick("milanaire", "presenter")}
                className="font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
              >
                Professional background: Milanaire.me (Separate Advisory Practice) →
              </a>
            </div>
          ) : null}

          {/* Offer Transparency */}
          <div className="mt-6 rounded-xl border border-border bg-muted/45 p-4 text-sm leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">Programme Transparency</p>
            <p className="mt-1">{PRESENTER_DETAIL.offerTransparency}</p>
          </div>

          {/* Distinct, readable, uncollapsible Regulatory Disclosure (>=14px high contrast) */}
          <div
            aria-label="Professional Background and Regulatory Disclosure"
            className="mt-5 space-y-2.5 rounded-xl border-2 border-foreground/20 bg-card p-5 text-sm leading-relaxed text-foreground"
          >
            <h3 className="font-display text-base font-bold text-foreground">
              {PRESENTER_DETAIL.disclosureTitle}
            </h3>
            {PRESENTER_DETAIL.disclosureParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {PRESENTER_DETAIL.generalDisclaimer}
          </p>
        </div>
      </div>
    </section>
  );
}

export function SessionDetailsSection() {
  const [chipDate, setChipDate] = useState(() => formatSessionDayMonth());
  const { open } = useRegistration();

  useEffect(() => {
    setChipDate(formatSessionDayMonth());
  }, []);

  return (
    <section id="session-details" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:py-16">
      <div className="text-center">
        <p className="label-caps text-xs text-[var(--brass)]">Session Schedule</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
          {SESSION_DETAILS.heading}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
          {SESSION_DETAILS.subheading}
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[var(--brass)]/50 bg-[var(--brass)]/10 px-4 py-3 text-center text-sm font-semibold text-foreground sm:text-base">
          <Calendar size={16} className="shrink-0 text-[var(--brass)]" />
          <span>Thursday, {chipDate}</span>
          <span aria-hidden="true">•</span>
          <Clock size={16} className="shrink-0 text-[var(--brass)]" />
          <span>9:00 PM to 10:30 PM IST</span>
        </div>

        <CountdownCard />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {SESSION_DETAILS.specs.map((spec) => (
            <div
              key={spec.label}
              className="rounded-xl border border-border bg-card px-4 py-3 text-center shadow-xs"
            >
              <p className="text-xs text-muted-foreground">{spec.label}</p>
              <p className="mt-1 font-display text-sm font-bold text-foreground sm:text-base">
                {spec.value}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-2 text-center">
          <Button
            onClick={() => open("session_details")}
            size="lg"
            className="h-12 w-full bg-primary px-10 text-base font-semibold text-primary-foreground transition-colors hover:bg-[var(--highlight)] sm:w-auto"
          >
            {SESSION_DETAILS.cta}
          </Button>
          <p className="mx-auto max-w-lg text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {SESSION_DETAILS.supportCopy}
          </p>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-14 sm:py-16">
      <div className="text-center">
        <p className="label-caps text-xs text-[var(--brass)]">Answers</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
          Frequently Asked Questions
        </h2>
      </div>

      <Accordion type="single" collapsible className="mt-8">
        {FAQ_ITEMS.map((item, idx) => (
          <AccordionItem key={item.q} value={`faq-${idx}`} className="border-border">
            <AccordionTrigger className="py-4 text-left font-display text-base font-semibold text-foreground hover:text-primary">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export function FinalCtaSection() {
  const [chipDate, setChipDate] = useState(() => formatSessionDayMonth());
  const { open } = useRegistration();

  useEffect(() => {
    setChipDate(formatSessionDayMonth());
  }, []);

  return (
    <section
      id="register"
      className="scroll-mt-24 bg-primary px-4 py-14 text-primary-foreground sm:py-20"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="label-caps inline-block rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-3.5 py-1 text-xs text-primary-foreground">
          {FINAL_CTA_CONTENT.badge}
        </span>
        <h2 className="mt-4 font-display text-2xl font-bold leading-snug sm:text-3xl">
          {FINAL_CTA_CONTENT.heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed opacity-90">
          {FINAL_CTA_CONTENT.copy}
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-primary-foreground/25 bg-primary-foreground/10 px-4 py-2 text-sm">
          <Calendar size={15} />
          <span>Next Live Session: Thursday, {chipDate} at 9:00 PM IST</span>
        </div>

        <div className="mt-7">
          <Button
            onClick={() => open("final_cta")}
            size="lg"
            className="h-12 w-full bg-[var(--background)] px-10 text-base font-semibold text-primary shadow-md transition-colors hover:bg-[var(--highlight)] hover:text-white sm:w-auto"
          >
            {FINAL_CTA_CONTENT.cta}
          </Button>
        </div>
        <p className="mt-3 text-xs opacity-80">{FINAL_CTA_CONTENT.subtext}</p>
      </div>
    </section>
  );
}

const BLOG_HIGHLIGHTS = [
  {
    tag: "Financial Clarity",
    title: "Your Financial App Shows You Everything. But Does It Tell You What Matters?",
    summary:
      "India's Account Aggregator makes tracking effortless. Does having every number in one app give you clarity on your priorities?",
    to: "/blog/financial-apps-vs-financial-planning" as const,
  },
  {
    tag: "Behavioural Finance",
    title: "You're Tracking Your Stocks Every Day. But Are You Tracking Your Financial Life?",
    summary:
      "Daily portfolio tracking feels productive. Why a calm household review habit matters more than watching market ticks.",
    to: "/blog/stop-tracking-stocks-every-day" as const,
  },
  {
    tag: "Money Organisation",
    title: "You Have Investments, Insurance and Savings. But Do You Have a Financial Plan?",
    summary:
      "Many families do not lack financial products. They lack a simple view of how those products connect with life goals.",
    to: "/blog/investments-vs-financial-plan" as const,
  },
];

export function HomepageBlogSection() {
  return (
    <section id="blog" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:py-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-caps text-xs text-[var(--brass)]">Educational Reading</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
            Notes on Indian Family Finance
          </h2>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Practical essays on financial literacy, household habits and organising your own money.
          </p>
        </div>
        <Link
          to="/blog"
          className="shrink-0 text-sm font-semibold text-primary underline underline-offset-4 hover:text-[var(--highlight)]"
        >
          Explore all articles →
        </Link>
      </div>

      <Link
        to="/blog/missed-health-insurance-renewal"
        className="group mt-7 block rounded-xl border border-[var(--brass)]/50 bg-card p-6 transition-all hover:border-[var(--brass)] hover:shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="label-caps rounded-full border border-[var(--brass)]/60 bg-[var(--brass)]/10 px-2.5 py-0.5 text-[#7d5a20]">
            Financial Awareness
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">5 min read</span>
        </div>
        <h3 className="mt-3 font-display text-lg font-bold text-foreground transition-colors group-hover:text-primary sm:text-xl">
          Seven Years of Health Insurance. One Missed Renewal. And a Costly Lesson.
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          They had paid premiums for seven years. When they needed the policy during a
          hospitalisation, they discovered it had lapsed nearly 60 days earlier. A lesson in keeping
          track of what your family owns.
        </p>
        <span className="mt-4 inline-flex items-center text-xs font-semibold text-primary group-hover:text-[var(--highlight)]">
          Read full article →
        </span>
      </Link>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {BLOG_HIGHLIGHTS.map((post) => (
          <Link
            key={post.to}
            to={post.to}
            className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-[var(--brass)]"
          >
            <div>
              <p className="label-caps text-xs text-[var(--brass)]">{post.tag}</p>
              <h3 className="mt-2 font-display text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                {post.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{post.summary}</p>
            </div>
            <span className="mt-4 inline-flex items-center text-xs font-semibold text-primary group-hover:text-[var(--highlight)]">
              Read article →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

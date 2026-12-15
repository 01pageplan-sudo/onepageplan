import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Clock, ShieldCheck } from "lucide-react";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import {
  FinalCtaSection,
  LearningOutcomesSection,
  SectionRule,
} from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";

const TITLE = "What You Will Learn | Money Reality Masterclass | OnePagePlan";
const DESCRIPTION =
  "Explore the six practical money management topics covered in the free 90-minute live Money Reality Masterclass with Milan Dodhia.";
const CANONICAL = `${SITE_URL}/masterclass/what-you-learn`;

export const Route = createFileRoute("/masterclass/what-you-learn")({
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
  component: WhatYouLearnPage,
});

const SESSION_FLOW = [
  {
    phase: "Minutes 0 to 25",
    title: "Seeing Your Complete Money Picture",
    detail:
      "We walk through a fictional Indian household to map income, fixed expenses, lifestyle spending and EMIs together on one page.",
  },
  {
    phase: "Minutes 25 to 55",
    title: "Protection, Reserves and Competing Goals",
    detail:
      "Understand why savings, investments and insurance serve separate roles, and how tax and inflation affect everyday purchasing power.",
  },
  {
    phase: "Minutes 55 to 75",
    title: "Building a Simple DIY Review Habit",
    detail:
      "Learn how to organise your own financial information using the One-Page Money Reality Sheet framework (link shared during the live session) and decide which questions deserve attention next.",
  },
  {
    phase: "Minutes 75 to 90",
    title: "Live Interactive Q&A",
    detail:
      "Milan answers submitted conceptual and money organisation questions live. No individual stock tips or product recommendations are provided.",
  },
];

function WhatYouLearnPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[
        { label: "Home", to: "/" },
        { label: "Masterclass", to: "/masterclass" },
        { label: "What You Will Learn" },
      ]}
    >
      <section className="mx-auto max-w-4xl px-4 pt-4 pb-6">
        <p className="label-caps text-xs text-[var(--brass)]">Curriculum Overview</p>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          What You Will Learn in the Money Reality Masterclass
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          This free 90-minute live session focuses on financial literacy and practical DIY money
          management. Instead of discussing hot stocks or complex products, we examine how everyday
          household money decisions fit together.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <BookOpen size={18} className="text-[var(--brass)]" />
            <p className="mt-2 font-display text-sm font-bold text-foreground">
              Fictional Case Study
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Reflect privately while we work through illustrative household numbers.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <Clock size={18} className="text-[var(--brass)]" />
            <p className="mt-2 font-display text-sm font-bold text-foreground">90 Minutes Live</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Structured teaching followed by live Q&amp;A. No recordings provided.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <ShieldCheck size={18} className="text-[var(--brass)]" />
            <p className="mt-2 font-display text-sm font-bold text-foreground">Education Only</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              No product pitches, stock tips or personalised recommendations.
            </p>
          </div>
        </div>
      </section>

      <LearningOutcomesSection />

      <SectionRule />

      <section className="mx-auto max-w-4xl px-4 py-14">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          How the 90 Minutes Are Structured
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {SESSION_FLOW.map((block) => (
            <div
              key={block.phase}
              className="rounded-xl border border-border bg-card p-5 shadow-xs"
            >
              <p className="label-caps text-[11px] text-[#7d5a20]">{block.phase}</p>
              <h3 className="mt-2 font-display text-base font-bold text-foreground">
                {block.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{block.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <FinalCtaSection />
    </SubpageShell>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Check, X } from "lucide-react";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import {
  FinalCtaSection,
  ProblemSection,
  SectionRule,
  WhoShouldAttendSection,
} from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";

const TITLE = "Who Should Attend | Money Reality Masterclass | OnePagePlan";
const DESCRIPTION =
  "See who benefits most from the free live Money Reality Masterclass, common money questions it explores, and what is outside the session.";
const CANONICAL = `${SITE_URL}/masterclass/who-should-attend`;

export const Route = createFileRoute("/masterclass/who-should-attend")({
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
  component: WhoShouldAttendPage,
});

const GOOD_FIT = [
  "You want to understand how your income, expenses, EMIs and investments connect.",
  "You prefer simple educational frameworks over tips and hype.",
  "You are willing to spend 90 calm minutes learning a DIY review process.",
  "You want practical questions to ask before making your next money decision.",
];

const NOT_A_FIT = [
  "You are looking for intraday trading calls or stock tips.",
  "You want guaranteed return claims or quick-profit schemes.",
  "You expect personalised product selection or an individual portfolio audit.",
  "You want a recorded replay instead of attending the live session.",
];

function WhoShouldAttendPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[
        { label: "Home", to: "/" },
        { label: "Masterclass", to: "/masterclass" },
        { label: "Who Should Attend" },
      ]}
    >
      <section className="mx-auto max-w-4xl px-4 pt-4 pb-2">
        <p className="label-caps text-xs text-[var(--brass)]">Audience Guide</p>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          Is the Money Reality Masterclass Right for You?
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          This session is built for adults who want stronger financial literacy and a calm,
          independent way to organise household finances.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-primary/30 bg-card p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-primary">A good fit if</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-foreground">
              {GOOD_FIT.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check size={16} className="mt-0.5 shrink-0 text-primary" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-muted/40 p-6">
            <h2 className="font-display text-lg font-bold text-foreground">
              Not designed for you if
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {NOT_A_FIT.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <WhoShouldAttendSection />

      <SectionRule />

      <ProblemSection />

      <FinalCtaSection />
    </SubpageShell>
  );
}

import { createFileRoute } from "@tanstack/react-router";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import {
  FinalCtaSection,
  PresenterDetailSection,
  SectionRule,
} from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";
import { buildPersonSchema } from "@/lib/seo";

const TITLE = "Meet Milan Dodhia | Financial Educator | OnePagePlan";
const DESCRIPTION =
  "Learn about Milan Dodhia, founder of OnePagePlan.in, his practical approach to financial literacy and DIY money management, and his regulatory disclosure.";
const CANONICAL = `${SITE_URL}/about-milan`;

export const Route = createFileRoute("/about-milan")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "profile" },
      { property: "og:url", content: CANONICAL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
  }),
  component: AboutMilanPage,
});

const TEACHING_PRINCIPLES = [
  {
    title: "Clarity Before Products",
    detail:
      "Most confusion does not come from having too few financial products. It comes from never seeing how existing income, commitments and policies connect.",
  },
  {
    title: "Simple Everyday Language",
    detail:
      "Concepts like purchasing power, emergency reserves and cash flow are taught using ordinary household examples rather than technical jargon.",
  },
  {
    title: "Independent DIY Learning",
    detail:
      "Participants learn structured questions and simple review habits so they can stay organised and make more informed decisions independently.",
  },
];

function AboutMilanPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[{ label: "Home", to: "/" }, { label: "Meet Milan Dodhia" }]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildPersonSchema()) }}
      />

      <section className="mx-auto max-w-4xl px-4 pt-4 pb-2">
        <p className="label-caps text-xs text-[var(--brass)]">About Your Educator</p>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          Meet Milan Dodhia
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Founder of OnePagePlan.in and financial educator focused on helping salaried professionals
          and families build financial literacy and independent money management habits.
        </p>
      </section>

      <PresenterDetailSection showAdvisoryLink={false} />

      <SectionRule />

      <section className="mx-auto max-w-4xl px-4 py-14">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          Approach to Financial Education
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {TEACHING_PRINCIPLES.map((item) => (
            <div key={item.title} className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <FinalCtaSection />
    </SubpageShell>
  );
}

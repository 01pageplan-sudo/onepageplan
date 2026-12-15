import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import { FinalCtaSection } from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";

const TITLE = "DIY Money Management Guide for Households | OnePagePlan";
const DESCRIPTION =
  "Learn a calm four-step DIY money management cycle to organise your accounts, SIPs, EMIs, insurance policies and family priorities independently.";
const CANONICAL = `${SITE_URL}/diy-money-management`;

export const Route = createFileRoute("/diy-money-management")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: CANONICAL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
  }),
  component: DiyMoneyManagementPage,
});

const DIY_CYCLE = [
  {
    step: "Step 01",
    title: "Gather Without Judging",
    body: "List what exists today across bank accounts, SIPs, EPF/PPF, loans and insurance policies on one sheet. Avoid making sudden changes before you see the complete picture.",
  },
  {
    step: "Step 02",
    title: "Separate Monthly From Annual",
    body: "Most households feel squeezed because annual costs (school fees, insurance renewals, travel) arrive unexpectedly inside a monthly budget. Setting aside a monthly average keeps cash flow steadier.",
  },
  {
    step: "Step 03",
    title: "Check Safety and Continuity",
    body: "Review whether your family knows where key records are kept, whether nominees are recorded correctly, and how many months of essential bills your liquid reserves could cover.",
  },
  {
    step: "Step 04",
    title: "Hold a Calm 6-Month Review",
    body: "DIY money management works best as a quiet habit rather than a daily chore. Reviewing one summary sheet twice a year beats checking stock prices every morning.",
  },
];

const HABITS = [
  "Keep a simple one-page index of accounts and policies without storing passwords on it.",
  "Link every ongoing SIP or saving bucket to an approximate time horizon (short, medium or long term).",
  "Read policy renewal reminders 30 days ahead so cover never lapses by mistake.",
  "Write down open questions so you learn calmly instead of reacting to social media noise.",
];

function DiyMoneyManagementPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[{ label: "Home", to: "/" }, { label: "DIY Money Management" }]}
    >
      <article className="mx-auto max-w-4xl px-4 pt-4 pb-14">
        <p className="label-caps text-xs text-[var(--brass)]">Independent Money Skills</p>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          DIY Money Management: Organising Your Finances Yourself
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Managing your own household money does not mean becoming a market analyst. It means
          building a clear, repeatable system so you understand what you earn, what you owe, what
          you own and what comes next.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {DIY_CYCLE.map((item) => (
            <div key={item.step} className="rounded-xl border border-border bg-card p-6 shadow-xs">
              <p className="label-caps text-[11px] text-[#7d5a20]">{item.step}</p>
              <h2 className="mt-2 font-display text-lg font-bold text-foreground">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>

        <section className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
            Simple Habits That Make DIY Easier
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-foreground sm:text-[15px]">
            {HABITS.map((habit) => (
              <li key={habit} className="flex items-start gap-2.5">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-primary" />
                <span className="leading-relaxed">{habit}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-border pt-5 text-sm">
            <Link
              to="/masterclass/worksheet"
              className="font-semibold text-primary underline underline-offset-4 hover:text-[var(--highlight)]"
            >
              Explore the One-Page Money Reality Sheet Framework
            </Link>
            <Link
              to="/money-management-basics"
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Money Management Basics <ArrowRight size={14} />
            </Link>
          </div>
        </section>

        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          Note: This guide provides general educational concepts for independent organisation. It
          does not provide personalised investment recommendations, tax advice or legal advice.
        </p>
      </article>

      <FinalCtaSection />
    </SubpageShell>
  );
}

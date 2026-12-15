import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import { FinalCtaSection } from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";

const TITLE = "Money Management Basics: Budgeting & Cash Flow | OnePagePlan";
const DESCRIPTION =
  "Learn everyday money management basics for Indian households: take-home income, fixed vs flexible expenses, irregular bills, EMIs and emergency reserves.";
const CANONICAL = `${SITE_URL}/money-management-basics`;

export const Route = createFileRoute("/money-management-basics")({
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
  component: MoneyManagementBasicsPage,
});

const ILLUSTRATIVE_ROWS = [
  {
    bucket: "Essential household expenses",
    example: "Rs. 52,000",
    share: "36%",
    note: "Rent or maintenance, groceries, utilities, commuting, schooling and health cover.",
  },
  {
    bucket: "EMI commitments",
    example: "Rs. 34,000",
    share: "23%",
    note: "Home, vehicle or education loan repayments already committed each month.",
  },
  {
    bucket: "Lifestyle and flexible spending",
    example: "Rs. 24,000",
    share: "17%",
    note: "Dining out, apparel, entertainment, subscriptions and discretionary choices.",
  },
  {
    bucket: "Available surplus for reserves and goals",
    example: "Rs. 35,000",
    share: "24%",
    note: "Before dividing between annual expense buffers, emergency reserves and long-term goals.",
  },
];

function MoneyManagementBasicsPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[{ label: "Home", to: "/" }, { label: "Money Management Basics" }]}
    >
      <article className="mx-auto max-w-4xl px-4 pt-4 pb-14">
        <p className="label-caps text-xs text-[var(--brass)]">Foundational Resource</p>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          Money Management Basics: Income, Expenses and Cash Flow
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Good household budgeting starts with visibility, not restriction. When you can see your
          fixed commitments alongside your flexible spending, everyday choices become simpler and
          calmer.
        </p>

        <section className="mt-10 space-y-4">
          <h2 className="font-display text-2xl font-bold text-foreground">
            An Illustrative Monthly Household Cash Flow
          </h2>
          <p className="text-sm text-muted-foreground">
            Fictional example using Rs. 1,45,000 combined take-home monthly income. Shown strictly
            to illustrate how household cash flow categories fit together.
          </p>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-right">Illustrative Amount</th>
                  <th className="p-4 text-right">Share</th>
                  <th className="hidden p-4 sm:table-cell">What belongs here</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ILLUSTRATIVE_ROWS.map((row) => (
                  <tr key={row.bucket}>
                    <td className="p-4 font-medium text-foreground">{row.bucket}</td>
                    <td className="tabular p-4 text-right font-semibold text-foreground">
                      {row.example}
                    </td>
                    <td className="tabular p-4 text-right text-muted-foreground">{row.share}</td>
                    <td className="hidden p-4 text-xs leading-relaxed text-muted-foreground sm:table-cell">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-bold text-foreground">
              1. Track Categories, Not Every Rupee
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Group spending into four broad buckets instead of logging tiny daily purchases. You
              get clarity without spreadsheet fatigue.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-bold text-foreground">
              2. Plan for Irregular Bills Early
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Divide yearly school fees, vehicle insurance and family trips by 12 so they never
              disrupt your regular month.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-display text-base font-bold text-foreground">
              3. Separate Emergency Cash
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Keep emergency reserves distinct from everyday spending money and long-term
              investments so urgent surprises feel manageable.
            </p>
          </div>
        </section>

        <div className="mt-10 flex flex-wrap gap-5 text-sm">
          <Link
            to="/masterclass/worksheet"
            className="inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4 hover:text-[var(--highlight)]"
          >
            Preview the One-Page Money Reality Sheet <ArrowRight size={14} />
          </Link>
          <Link
            to="/financial-literacy"
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Explore Financial Literacy <ArrowRight size={14} />
          </Link>
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Read Blog Articles <ArrowRight size={14} />
          </Link>
        </div>
      </article>

      <FinalCtaSection />
    </SubpageShell>
  );
}

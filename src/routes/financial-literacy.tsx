import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Shield, TrendingUp, Wallet } from "lucide-react";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import { FinalCtaSection, SectionRule } from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";

const TITLE = "Financial Literacy for Everyday Money Decisions | OnePagePlan";
const DESCRIPTION =
  "Understand practical financial literacy in India: everyday money concepts, cash flow awareness, emergency reserves, protection and informed decision-making.";
const CANONICAL = `${SITE_URL}/financial-literacy`;

export const Route = createFileRoute("/financial-literacy")({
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
  component: FinancialLiteracyPage,
});

const PILLARS = [
  {
    icon: Wallet,
    title: "Cash Flow Awareness",
    text: "Knowing where your monthly salary actually goes across essential bills, lifestyle choices, EMIs and irregular annual expenses.",
  },
  {
    icon: Shield,
    title: "Understanding Protection",
    text: "Separating pure risk cover (term life and health insurance) from savings or investments, and tracking renewal dates and nominees.",
  },
  {
    icon: TrendingUp,
    title: "Real Purchasing Power",
    text: "Seeing how inflation and taxation affect what your savings can actually buy in the future, rather than looking only at headline rates.",
  },
  {
    icon: BookOpen,
    title: "Informed Questions",
    text: "Knowing which practical questions to ask before purchasing a policy, starting another SIP or taking on a long-term EMI.",
  },
];

const SIMPLE_GLOSSARY = [
  {
    term: "Emergency Reserve",
    meaning:
      "Accessible liquid money set aside separately to cover essential household bills and EMIs during an unexpected income break or urgent expense.",
  },
  {
    term: "Irregular or Annual Expenses",
    meaning:
      "Predictable costs that do not hit every month, such as school fees, insurance premiums, car servicing or festivals, often missed in monthly budgets.",
  },
  {
    term: "Nominal Return vs Real Return",
    meaning:
      "Nominal return is the stated interest or growth figure. Real return estimates what remains after accounting for assumed tax and inflation.",
  },
  {
    term: "Nominee Record",
    meaning:
      "The person recorded with a bank, fund house or insurer to receive proceeds on behalf of legal heirs, which should stay updated and known to your family.",
  },
];

function FinancialLiteracyPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[{ label: "Home", to: "/" }, { label: "Financial Literacy" }]}
    >
      <article className="mx-auto max-w-4xl px-4 pt-4 pb-14">
        <p className="label-caps text-xs text-[var(--brass)]">Personal Finance Education</p>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          Financial Literacy for Everyday Life in India
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Financial literacy is not about memorising stock market charts or learning complex tax
          sections. It is the practical ability to understand your own income, commitments, savings
          and future responsibilities so you can make calmer, more informed decisions.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-xl border border-border bg-card p-6 shadow-xs"
              >
                <Icon size={20} className="text-[var(--brass)]" />
                <h2 className="mt-3 font-display text-lg font-bold text-foreground">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.text}</p>
              </div>
            );
          })}
        </div>

        <SectionRule />

        <section className="py-12">
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Why Earning More Does Not Automatically Build Clarity
          </h2>
          <div className="mt-4 max-w-3xl space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              Most working adults spend decades studying to grow their career income. Along the way,
              they open bank accounts, start SIPs, buy insurance policies and take EMIs, often at
              different times and for different reasons.
            </p>
            <p>
              Without basic financial literacy, those decisions sit in separate apps and folders. A
              single page overview helps you see how each piece affects your household today and in
              the years ahead.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
            Four Everyday Terms in Plain Language
          </h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {SIMPLE_GLOSSARY.map((entry) => (
              <div key={entry.term} className="rounded-lg border border-border bg-muted/30 p-4">
                <dt className="font-display text-sm font-bold text-foreground">{entry.term}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {entry.meaning}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-10 flex flex-wrap gap-4 text-sm">
          <Link
            to="/diy-money-management"
            className="inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4 hover:text-[var(--highlight)]"
          >
            Explore DIY Money Management <ArrowRight size={14} />
          </Link>
          <Link
            to="/money-management-basics"
            className="inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4 hover:text-[var(--highlight)]"
          >
            Read Money Management Basics <ArrowRight size={14} />
          </Link>
          <Link
            to="/masterclass/worksheet"
            className="inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4 hover:text-[var(--highlight)]"
          >
            Preview the Free One-Page Sheet <ArrowRight size={14} />
          </Link>
        </div>
      </article>

      <FinalCtaSection />
    </SubpageShell>
  );
}

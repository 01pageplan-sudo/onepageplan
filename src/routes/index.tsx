import { createFileRoute } from "@tanstack/react-router";

import { MasterclassPageContent } from "@/components/site/masterclass/MasterclassPageContent";
import { SEO_META } from "@/data/masterclass";

const { title, description, canonical } = SEO_META.homepage;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonical },
      { property: "og:site_name", content: "OnePagePlan" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: canonical }],
  }),
  component: Homepage,
});

function Homepage() {
  return <MasterclassPageContent variant="homepage" />;
}

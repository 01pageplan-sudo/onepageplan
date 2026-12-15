import { FAQ_ITEMS, CONTACT, SITE_URL } from "@/data/masterclass";
import { getNextSessionIST } from "@/lib/session";

/**
 * Generates accurate Schema.org JSON-LD for educational organisation,
 * educator person, upcoming live educational event, breadcrumbs, and FAQs.
 *
 * Strictly does NOT classify OnePagePlan as a regulated financial advisory
 * business or InvestmentAdviser, and never includes fabricated ratings or reviews.
 */
export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "OnePagePlan",
    url: SITE_URL,
    email: CONTACT.email,
    telephone: CONTACT.phone,
    description:
      "Independent financial literacy and DIY money management education initiative founded by Milan Dodhia.",
    founder: {
      "@type": "Person",
      name: "Milan Dodhia",
      jobTitle: "Founder and Financial Educator",
      sameAs: [CONTACT.linkedinUrl],
    },
  };
}

export function buildPersonSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Milan Dodhia",
    jobTitle: "Founder, OnePagePlan.in & Financial Educator",
    url: `${SITE_URL}/about-milan`,
    worksFor: {
      "@type": "EducationalOrganization",
      name: "OnePagePlan",
      url: SITE_URL,
    },
    sameAs: [CONTACT.linkedinUrl, CONTACT.substackUrl],
  };
}

export function buildEducationalEventSchema() {
  const start = getNextSessionIST();
  const end = new Date(start.getTime() + 90 * 60 * 1000);

  return {
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: "The Money Reality Masterclass",
    description:
      "A free 90-minute live online session focused on financial literacy, household money management and DIY learning.",
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    isAccessibleForFree: true,
    inLanguage: "en-IN",
    location: {
      "@type": "VirtualLocation",
      url: `${SITE_URL}/masterclass`,
    },
    organizer: {
      "@type": "EducationalOrganization",
      name: "OnePagePlan",
      url: SITE_URL,
    },
    performer: {
      "@type": "Person",
      name: "Milan Dodhia",
      jobTitle: "Financial Educator",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/masterclass/register`,
    },
  };
}

export function buildBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

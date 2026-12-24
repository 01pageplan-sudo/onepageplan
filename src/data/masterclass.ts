/**
 * Centralised content configuration and single source of truth for
 * OnePagePlan.in homepage, dedicated Google Ads landing page (/masterclass),
 * and standalone sitelink pages.
 *
 * Writing rules enforced:
 * - No em dashes anywhere.
 * - Natural Indian English with British spelling conventions.
 * - Financial literacy and DIY money management positioning only.
 * - Zero fabricated testimonials, statistics, counters or ratings.
 * - Verified individual SEBI disclosure separated from OnePagePlan.in.
 * - Worksheet is shared exclusively via a separate link during the live Masterclass.
 * - Silver, Gold and Diamond are exclusively educational programmes.
 */

export const SITE_URL = "https://www.onepageplan.in";

export const GOOGLE_ADS_ID = "AW-18508823802";
export const GOOGLE_ADS_CONVERSION_SEND_TO = "AW-18508823802/wH2bCP6fsZodEPr52PlE";
export const SEBI_REGISTRATION_NUMBER = "INA000023700";
export const WHATSAPP_CONSENT_WORDING =
  "I agree to receive my Masterclass joining link and session reminders from OnePagePlan on WhatsApp.";
export const WHATSAPP_CONSENT_VERSION = "whatsapp_joining_reminders_v2";

export const CONTACT = {
  email: "connect@onepageplan.in",
  phone: "+91 816 966 0060",
  phoneHref: "tel:+918169660060",
  linkedinUrl: "https://www.linkedin.com/in/milanaire-me",
  milanaireUrl: "https://milanaire.me",
  substackUrl: "https://substack.com/@themilanaireletter",
  milanInstagramUrl: "https://www.instagram.com/logician_milan/",
  operatingEntity: "Manrrs Wellness LLP",
} as const;

export const SEO_META = {
  homepage: {
    title: "Financial Literacy & DIY Money Management | OnePagePlan",
    description:
      "Learn to understand your income, expenses, savings and financial goals through practical financial education and DIY money management.",
    canonical: `${SITE_URL}/`,
  },
  masterclass: {
    title: "Free Personal Finance Masterclass | OnePagePlan",
    description:
      "Join a free 90-minute live masterclass with Milan Dodhia. Learn practical money management and financial literacy through a simple DIY approach.",
    canonical: `${SITE_URL}/masterclass`,
  },
} as const;

export const HERO_CONTENT = {
  topLabel: "FREE LIVE MONEY REALITY MASTERCLASS",
  headlineLine1: "You earn. You save. You invest.",
  headlineLine2: "But do you really understand your money?",
  supportingParagraph1:
    "Your salary, expenses, EMIs, SIPs, insurance policies and family responsibilities are all connected.",
  supportingParagraph2:
    "Learn how to bring them together through a simple DIY approach to understanding and managing your money.",
  secondaryLine:
    "Discover how to see your financial life on one page and make more informed money decisions.",
  hostLine: "Hosted live by Milan Dodhia • Founder, OnePagePlan.in • Financial Educator",
  primaryCta: "Reserve My Free Seat",
  ctaSupportText: "Free registration • No payment required • Instant confirmation",
  metaBadges: {
    dayTime: "Thursday at 9:00 PM IST",
    duration: "90 minutes",
    format: "Live online",
    language: "English",
    qa: "Interactive Q&A",
  },
} as const;

export const EARLY_CREDIBILITY = {
  name: "Milan Dodhia",
  role: "Founder, OnePagePlan.in",
  subtitle: "Financial Educator",
  copy1:
    "Over the years, Milan has conducted dozens of financial education sessions, helping hundreds of participants better understand their relationship with money.",
  copy2:
    "His approach focuses on simplifying everyday money decisions and helping individuals develop the knowledge and confidence to manage their own finances.",
  linkText: "Meet Your Educator",
} as const;

export const PROBLEM_SECTION = {
  headingLine1: "You were taught how to earn money.",
  headingLine2: "But were you ever taught how to manage it?",
  supportingCopy:
    "Most of us spend years developing the skills required to earn an income. Very few of us receive a structured education on how to manage that income.",
  situations: [
    "My income has increased, but my savings haven't grown proportionately.",
    "I invest regularly, but I am unsure how my investments connect with my future goals.",
    "I have insurance policies, but I don't fully understand what they cover.",
    "I am managing EMIs while trying to save for my family's future.",
    "I know what I want to achieve, but I haven't organised my financial priorities.",
    "I have financial information scattered across different applications, documents and accounts.",
    "I want to understand my money well enough to make informed decisions independently.",
  ],
  closingStatement:
    "If some of these situations sound familiar, the Money Reality Masterclass is designed to help you understand the bigger picture.",
  cta: "Reserve My Free Seat",
} as const;

export interface WorksheetPreviewPillar {
  label: string;
  summary: string;
}

/**
 * Simplified illustrative preview only.
 * The complete One-Page Money Reality Sheet is NOT reproduced on the website
 * and is shared exclusively via a separate link during the live Masterclass.
 */
export const WORKSHEET_CONTENT = {
  kicker: "Live Session Framework",
  heading: "See Your Financial Life on One Page",
  supportingCopy1:
    "During the live Masterclass, Milan will introduce you to the One-Page Money Reality Sheet and demonstrate how to bring your financial information together in one place.",
  supportingCopy2:
    "The worksheet will be shared through an exclusive link during the live session.",
  highlight: "Available during the live Masterclass",
  sampleNotice: "Simplified illustrative preview",
  privacyNote:
    "Designed to be completed privately on your own. OnePagePlan does not collect, upload or store your personal financial details.",
  cta: "Reserve My Free Seat",
  upgradeNote:
    "The free worksheet introduced in the Masterclass provides a basic starting overview. Comprehensive guided implementation is part of Silver: The Calm Money System, with advanced educational tracks available in Gold and Diamond.",
  previewPillars: [
    {
      label: "Cash Flow Snapshot",
      summary: "Seeing income, household spending and monthly commitments side by side.",
    },
    {
      label: "Savings and Investments",
      summary: "Organising existing balances and ongoing contributions in one calm view.",
    },
    {
      label: "Protection and Reserves",
      summary: "Checking emergency buffers, insurance awareness and family readiness.",
    },
    {
      label: "Priorities and Open Questions",
      summary: "Noting upcoming responsibilities and areas that deserve further learning.",
    },
  ] as readonly WorksheetPreviewPillar[],
} as const;

export const LEARNING_OUTCOMES = {
  heading: "What You Will Learn in 90 Minutes",
  intro:
    "A practical, step-by-step session focused on financial literacy and independent household money management. No product pitches and no personalised recommendations.",
  items: [
    {
      number: "01",
      title: "Understand Your Money Reality",
      description:
        "Understand how your income is distributed across expenses, financial commitments, savings and investments.",
    },
    {
      number: "02",
      title: "Understand Your Financial Commitments",
      description:
        "Explore how EMIs, recurring expenses and family responsibilities influence everyday money decisions.",
    },
    {
      number: "03",
      title: "Identify Gaps in Your Financial Understanding",
      description:
        "Recognise the questions you should be asking about savings, insurance, emergency reserves and future responsibilities.",
    },
    {
      number: "04",
      title: "Look Beyond Individual Investments",
      description:
        "Understand why owning multiple SIPs, insurance policies and financial products may still leave you without a clear picture of your money.",
    },
    {
      number: "05",
      title: "Organise Your Financial Priorities",
      description:
        "Learn a simple DIY framework to organise your financial information around your life goals.",
    },
    {
      number: "06",
      title: "Create Your Next Steps",
      description:
        "Understand how to conduct a basic financial review and identify areas that require further learning.",
    },
  ],
  disclaimer:
    "Attendees do not receive personalised recommendations, product selection or individual portfolio reviews during this session.",
} as const;

export const WHO_SHOULD_ATTEND = {
  heading: "Who Is This Masterclass For?",
  audiences: [
    "Salaried professionals who want to understand their money better.",
    "Individuals beginning their personal finance journey.",
    "Working couples managing shared financial responsibilities.",
    "Parents organising their family's financial priorities.",
    "Individuals who already save and invest but want greater clarity.",
    "Anyone interested in developing practical money management skills.",
    "Individuals who prefer a DIY approach to managing their finances.",
  ],
  clarificationTitle: "Financial Education Only",
  clarification:
    "This session is designed for financial education and independent learning. It does not provide stock tips, trading calls, individual investment recommendations, guaranteed returns or personalised investment advice.",
  cta: "Reserve My Free Seat",
} as const;

export interface ParticipantVideoItem {
  id: string;
  title: string;
  label: string;
  /**
   * Compliance gate: Existing YouTube Short assets are retained here,
   * but remain excluded from the Google Ads landing page (/masterclass)
   * until transcript and advisory-separation review is completed.
   */
  complianceVerified: boolean;
  reviewNote: string;
}

export const PARTICIPANT_VIDEOS = {
  heading: "What Participants Say About Their Learning Experience",
  supportingCopy:
    "Hear from participants who have taken steps towards understanding and managing their money better.",
  items: [
    {
      id: "g3cl2_WIzhQ",
      title: "Participant learning experience video 1",
      label: "Participant Video 1",
      complianceVerified: false,
      reviewNote:
        "Retained from existing Testimonials.tsx. Pending manual content review to confirm no investment return claims or advisory client testimonials.",
    },
    {
      id: "nUNP9Do0y7c",
      title: "Participant learning experience video 2",
      label: "Participant Video 2",
      complianceVerified: false,
      reviewNote:
        "Retained from existing Testimonials.tsx. Pending manual content review to confirm no investment return claims or advisory client testimonials.",
    },
    {
      id: "Hng9FIQ8z4A",
      title: "Participant learning experience video 3",
      label: "Participant Video 3",
      complianceVerified: false,
      reviewNote:
        "Retained from existing Testimonials.tsx. Pending manual content review to confirm no investment return claims or advisory client testimonials.",
    },
  ] as readonly ParticipantVideoItem[],
} as const;

export const PRESENTER_DETAIL = {
  heading: "Meet Your Educator",
  name: "Milan Dodhia",
  role: "Founder, OnePagePlan.in",
  subtitle: "Financial Educator",
  paragraphs: [
    "Over the years, I have seen people work hard, earn more, accumulate investments and purchase insurance policies, yet remain uncertain about their financial future.",
    "Many of us have spent years learning how to earn money. Very little time has been spent learning how to manage it.",
    "I created OnePagePlan to help individuals and families understand how their everyday money decisions connect with the life they want to build.",
    "My aim is to make financial education practical, understandable and useful in everyday life.",
  ],
  verifiedBackground: [
    { value: "MBA (Finance)", label: "Postgraduate degree in finance" },
    { value: "NISM Series X-A & X-B", label: "Verified certification series codes" },
    { value: "7.5 Years", label: "Prior experience in equity research" },
    {
      value: "13 Years (Prior)",
      label: "Licensed mutual fund distributor (licence surrendered April 2026)",
    },
  ],
  disclosureTitle: "Professional Background and Regulatory Disclosure",
  disclosureParagraphs: [
    "Milan Dodhia is individually registered with the Securities and Exchange Board of India (SEBI) as a Part-time Investment Adviser, Registration No. INA000023700.",
    "His investment advisory practice is conducted independently through Milanaire.me.",
    "OnePagePlan.in is a separate financial education initiative focused on financial literacy, money management and DIY learning.",
    "The Money Reality Masterclass and the Silver, Gold and Diamond programmes are educational offerings. Participation does not constitute personalised investment advice or establish an investment adviser-client relationship.",
    "These educational services fall outside the purview of SEBI. Complaints relating to these educational services cannot be raised with SEBI.",
    "SEBI registration does not constitute endorsement or approval of OnePagePlan.in or its educational programmes.",
  ],
  offerTransparency:
    "During the session, Milan introduces Silver: The Calm Money System, an optional paid financial education programme. Advanced educational programmes (Gold and Diamond) are also available on OnePagePlan.in. Enrolment is entirely optional.",
  generalDisclaimer:
    "All sessions, frameworks and examples are for general educational purposes only. For personal tax questions, consult a Chartered Accountant. For legal questions, consult a qualified lawyer.",
} as const;

export const SESSION_DETAILS = {
  heading: "Join the Next Live Money Reality Masterclass",
  subheading:
    "Set aside 90 minutes to understand how your everyday money decisions connect together.",
  specs: [
    { label: "Registration Fee", value: "Free" },
    { label: "Duration", value: "90 Minutes" },
    { label: "Language", value: "English" },
    { label: "Format", value: "Live Online" },
    { label: "Live Q&A", value: "Included" },
    { label: "Recording", value: "Not Available" },
  ],
  cta: "Reserve My Free Seat",
  supportCopy:
    "Receive your registration confirmation and joining details by email, and on WhatsApp if you select and confirm WhatsApp reminders.",
} as const;

export const REGISTRATION_COPY = {
  heading: "Reserve Your Free Seat",
  subheading: "Enter your details below to receive your confirmation and joining link.",
  submitLabel: "Reserve My Free Seat",
  submittingLabel: "Reserving your seat...",
  supportingText: "Free registration • No payment required",
  deliveryHeading: "How would you like to receive your joining details?",
  optionEmailAndWhatsApp: "Email and WhatsApp",
  optionEmailAndWhatsAppHint: "Preferred for timely joining links and session reminders",
  optionEmailOnly: "Email only",
  optionEmailOnlyHint: "Receive confirmation and joining link by email only",
  whatsappConsentLabel: WHATSAPP_CONSENT_WORDING,
  whatsappOptOutNote:
    "You can opt out anytime by replying STOP. Unrelated promotional messages are not included.",
  privacyNote:
    "Your joining link is sent to your chosen channel. WhatsApp reminders require your explicit confirmation above.",
} as const;

export const LEARNING_INTEREST_QUESTION = {
  question: "What would you most like to understand during the Masterclass?",
  helper:
    "Optional quick question. This helps Milan focus the live Q&A. Your response is kept strictly internal and is never shared with advertising platforms.",
  options: [
    "Managing monthly expenses",
    "Balancing EMIs and savings",
    "Organising family financial goals",
    "Understanding existing investments",
    "Preparing for retirement",
    "Understanding my overall financial situation",
  ],
  skipLabel: "Skip for now",
  submitLabel: "Save Preference",
  savedMessage: "Thank you. Your preference has been noted for the live session.",
} as const;

export const FAQ_ITEMS = [
  {
    q: "Is the Masterclass really free?",
    a: "Yes. The Money Reality Masterclass is free to attend. No payment is required to register.",
  },
  {
    q: "Do I need prior financial knowledge?",
    a: "No. The session is designed to explain personal finance concepts in simple and practical language.",
  },
  {
    q: "What will I learn?",
    a: "You will learn how to understand your income, expenses, financial commitments, savings and future goals through a structured DIY approach.",
  },
  {
    q: "Will I receive the One-Page Money Reality Sheet?",
    a: "Yes. Milan will share a separate link to access the worksheet during the live Masterclass. Please attend the session to receive the link and understand how to use the worksheet.",
  },
  {
    q: "Is this suitable if I already invest through SIPs?",
    a: "Yes. The session will help you understand how individual investments connect with your wider financial responsibilities and goals.",
  },
  {
    q: "Will I receive personalised investment recommendations?",
    a: "No. This is a financial education session. Individual securities, investment products and personalised portfolio recommendations will not be provided.",
  },
  {
    q: "Is OnePagePlan.in registered with SEBI?",
    a: "OnePagePlan.in is a separate financial education initiative. Milan Dodhia is individually registered with the Securities and Exchange Board of India (SEBI) as a Part-time Investment Adviser, Registration No. INA000023700. His investment advisory practice is conducted independently through Milanaire.me.",
  },
  {
    q: "Does attending the Masterclass make me an advisory client?",
    a: "No. The Money Reality Masterclass and the Silver, Gold and Diamond programmes are educational offerings. Participation does not constitute personalised investment advice or establish an investment adviser-client relationship.",
  },
  {
    q: "Can my spouse attend the Masterclass with me?",
    a: "Absolutely. You and your spouse are welcome to attend together using the same device. We recommend registering individually so that both of you receive the session details and reminders and can participate independently if required.",
  },
  {
    q: "Will a recording be available?",
    a: "No. This is a live interactive session, and a recording will not be provided.",
  },
  {
    q: "Will there be a paid programme?",
    a: "Yes. Milan will introduce Silver: The Calm Money System for participants interested in continuing their financial education through a more comprehensive structured programme. Advanced educational programmes (Gold and Diamond) are also available. Enrolment is entirely optional.",
  },
  {
    q: "How will I receive the joining link?",
    a: "Your private webinar room link is sent directly to your registered email address, and to WhatsApp if you select and confirm WhatsApp reminders. You also receive scheduled reminders before the live session.",
  },
  {
    q: "What happens after registration?",
    a: "You immediately see your confirmation page with an option to add the session to Google Calendar, optionally share what you want to understand, and submit a question for the live Q&A.",
  },
  {
    q: "Do I have to share personal financial information?",
    a: "No. We walk through a fictional household example during the session. Keep your bank statements, account details, passwords and personal documents completely private.",
  },
] as const;

export const FOOTER_DISCLOSURE = {
  heading: "Educational and Regulatory Disclosure",
  paragraphs: [
    "Milan Dodhia is individually registered with the Securities and Exchange Board of India (SEBI) as a Part-time Investment Adviser, Registration No. INA000023700.",
    "His investment advisory practice is conducted independently through Milanaire.me.",
    "OnePagePlan.in is a separate financial education initiative focused on financial literacy, money management and DIY learning.",
    "The Money Reality Masterclass and the Silver, Gold and Diamond programmes are educational offerings. Participation does not constitute personalised investment advice or establish an investment adviser-client relationship.",
    "These educational services fall outside the purview of SEBI. Complaints relating to these educational services cannot be raised with SEBI.",
    "SEBI registration does not constitute endorsement or approval of OnePagePlan.in or its educational programmes.",
  ],
  extraNote:
    "Operated by Manrrs Wellness LLP. No returns are promised or implied. For personal tax questions, consult a Chartered Accountant. For legal matters, consult a qualified lawyer.",
} as const;

export interface SitelinkAsset {
  linkText: string;
  desc1: string;
  desc2: string;
  path: string;
  intent: string;
  tier: "priority" | "additional";
}

/**
 * Validated Google Ads sitelink definitions.
 * Primary advertising Final URL: https://www.onepageplan.in/masterclass (not duplicated below).
 * Limits: linkText <= 25 chars, desc1 <= 35 chars, desc2 <= 35 chars.
 */
export const GOOGLE_ADS_SITELINKS: readonly SitelinkAsset[] = [
  {
    linkText: "Reserve Your Free Seat",
    desc1: "Register for the next session",
    desc2: "Get instant confirmation",
    path: "/masterclass/register",
    intent: "Direct high-intent signup",
    tier: "priority",
  },
  {
    linkText: "What You Will Learn",
    desc1: "Explore the session topics",
    desc2: "Discover practical money skills",
    path: "/masterclass/what-you-learn",
    intent: "Curriculum evaluation",
    tier: "priority",
  },
  {
    linkText: "Money Reality Worksheet",
    desc1: "Explore the one-page framework",
    desc2: "Shared during the live session",
    path: "/masterclass/worksheet",
    intent: "Live framework overview",
    tier: "priority",
  },
  {
    linkText: "Date and Session Details",
    desc1: "Check the upcoming session",
    desc2: "View timing and live format",
    path: "/masterclass/session-details",
    intent: "Schedule and logistics",
    tier: "priority",
  },
  {
    linkText: "Meet Milan Dodhia",
    desc1: "Meet your financial educator",
    desc2: "Understand his approach",
    path: "/about-milan",
    intent: "Educator credibility and trust",
    tier: "priority",
  },
  {
    linkText: "Who Should Attend",
    desc1: "See who the session is for",
    desc2: "Explore common money questions",
    path: "/masterclass/who-should-attend",
    intent: "Audience qualification",
    tier: "priority",
  },
  {
    linkText: "Masterclass FAQs",
    desc1: "Find answers before joining",
    desc2: "Understand how it works",
    path: "/masterclass/faq",
    intent: "Objection handling",
    tier: "priority",
  },
  {
    linkText: "DIY Money Management",
    desc1: "Learn to manage your money",
    desc2: "Develop practical money skills",
    path: "/diy-money-management",
    intent: "Self-directed learning",
    tier: "priority",
  },
  {
    linkText: "Financial Literacy",
    desc1: "Learn everyday money concepts",
    desc2: "Build financial awareness",
    path: "/financial-literacy",
    intent: "Educational category discovery",
    tier: "additional",
  },
  {
    linkText: "Money Management Basics",
    desc1: "Understand income and expenses",
    desc2: "Explore everyday money habits",
    path: "/money-management-basics",
    intent: "Foundational education",
    tier: "additional",
  },
  {
    linkText: "Personal Finance Blog",
    desc1: "Read practical money insights",
    desc2: "Explore educational articles",
    path: "/blog",
    intent: "Content exploration",
    tier: "additional",
  },
] as const;

export const FINAL_CTA_CONTENT = {
  badge: "FREE LIVE SESSION",
  heading: "See your financial life clearly on one page",
  copy: "Join Milan Dodhia live this Thursday for 90 minutes of practical financial literacy and DIY money management. No product pitches, no jargon and no payment required.",
  cta: "Reserve My Free Seat",
  subtext: "Free registration • Live online • Instant confirmation",
} as const;

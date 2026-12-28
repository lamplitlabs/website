/** Single source of truth for the public contact address (contact section, privacy page, Organization JSON-LD, PDP notify-me). */
export const contactEmail = "hello@lamplitlabs.com";

export interface ProductHighlight {
  title: string;
  description: string;
}

export type ProductStatus = "Live" | "In development";
export type ProductCreativeWorkStatus = "Published" | "In development";
export type ProductCategory =
  | "AI"
  | "Education"
  | "Developer Tools"
  | "Azure"
  | "Celebrations";

export const productCategories: ProductCategory[] = [
  "AI",
  "Education",
  "Developer Tools",
  "Azure",
  "Celebrations",
];

export interface ProductSchema {
  name: string;
  applicationCategory: "BusinessApplication" | "UtilitiesApplication";
  featureList: string[];
}

export interface Product {
  slug: string;
  name: string;
  title: string;
  /**
   * The line printed under the name on the product's catalogue card: what a
   * visitor does with it, in a few words. The card shows `title` when unset.
   * Search reads it (lib/product-search.ts), so the words on a card find it.
   */
  task?: string;
  description: string;
  longDescription: string;
  url: string;
  /** Live marketing site while the app itself is still in development. */
  websiteUrl?: string;
  cover: string;
  tags: string[];
  category: ProductCategory;
  highlights: ProductHighlight[];
  featured?: boolean;
  status: ProductStatus;
  /**
   * Month (YYYY-MM) the current `status` label took effect, so visitors see a
   * status history ("Live since March 2026", see `formatStatusSince`) instead
   * of only the label. Update it whenever `status` changes.
   */
  statusSince: string;
  /**
   * Date (YYYY-MM-DD) this product's listing was last changed in any way
   * (copy, highlights, links, status), independent of `statusSince`, which
   * only moves when the status label changes. Rendered on the detail page as
   * "Listing updated …" so visitors can tell a current page from a stale one.
   * Bump it whenever you edit this product's entry.
   */
  lastUpdated: string;
  /**
   * Where a visitor can follow real progress on an unreleased product: an
   * https URL or a repository-relative doc path. tests/site-data.test.mjs
   * requires it for every product whose status is "In development", so a
   * stale status label can never ship without a live place to track it.
   */
  trackingDoc?: string;
  /**
   * One sentence for visitors of an in-development product: what is being
   * built right now and what unblocks release, so the status badge is more
   * than a label plus a date. Rendered next to the status badge on the
   * detail page when `status` is "In development".
   */
  roadmapNote?: string;
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  schema?: ProductSchema;
  /** Platform for the JSON-LD `operatingSystem` (e.g. "Android"); defaults to "Web" when unset. */
  operatingSystem?: string;
}

/** Single source of truth for product status checks used across the UI. */
export function isProductLive(product: Pick<Product, "status">): boolean {
  return product.status === "Live";
}

export function isProductInDevelopment(
  product: Pick<Product, "status">,
): boolean {
  return product.status === "In development";
}

/**
 * JSON-LD `creativeWorkStatus`, derived from `status` so the structured data
 * can never drift from the catalog label (the class of bug fixed in 3e043b8).
 * It is intentionally not a literal field on ProductSchema.
 */
export function productCreativeWorkStatus(
  product: Pick<Product, "status">,
): ProductCreativeWorkStatus {
  return isProductLive(product) ? "Published" : "In development";
}

/**
 * Months after which an "In development" label is considered stale: the same
 * threshold tests/site-data.test.mjs enforces on the catalog, exported so the
 * detail page and the test can never disagree about what "stale" means.
 */
export const staleInDevelopmentMonths = 12;

/** Whole months elapsed from a `statusSince` month (YYYY-MM) to `now`; NaN when unparsable. */
export function monthsSinceStatus(
  product: Pick<Product, "statusSince">,
  now: Date = new Date(),
): number {
  const [year, month] = (product.statusSince ?? "").split("-").map(Number);
  if (!Number.isInteger(year) || !Number.isInteger(month)) return NaN;
  return now.getUTCFullYear() * 12 + now.getUTCMonth() - (year * 12 + (month - 1));
}

/**
 * True when a product has carried the "In development" label for more than
 * `staleInDevelopmentMonths`. The detail page uses it to tell visitors plainly
 * that the status has not been refreshed and to point them at the tracking
 * page, instead of showing an indefinite "coming soon".
 */
export function isProductStatusStale(
  product: Pick<Product, "status" | "statusSince">,
  now: Date = new Date(),
): boolean {
  if (!isProductInDevelopment(product)) return false;
  const months = monthsSinceStatus(product, now);
  return Number.isFinite(months) && months > staleInDevelopmentMonths;
}

/**
 * Human-readable form of a product's `lastUpdated` date (YYYY-MM-DD), e.g.
 * "6 October 2026". Rendered in UTC so the static export does not depend on
 * the build machine's time zone; returns the raw string when unparsable.
 */
export function formatLastUpdated(lastUpdated: string): string {
  const [year, month, day] = (lastUpdated ?? "").split("-").map(Number);
  if (![year, month, day].every(Number.isInteger)) return lastUpdated;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Human-readable form of a product's `statusSince` month (YYYY-MM), e.g.
 * "March 2026". Rendered in UTC for the same reason as `formatLastUpdated`;
 * returns the raw string when unparsable.
 */
export function formatStatusSince(statusSince: string): string {
  const [year, month] = (statusSince ?? "").split("-").map(Number);
  if (![year, month].every(Number.isInteger)) return statusSince;
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * `href` for the "Notify me" link on in-development product pages. The
 * subject is percent-encoded so product names containing `&`, `?`, `#`, `+`
 * or non-ASCII characters survive the mailto URL instead of being cut off
 * or read as extra query parameters by the mail client.
 */
export function productNotifyMeHref(
  product: Pick<Product, "name">,
  email: string = contactEmail,
): string {
  return `mailto:${email}?subject=${encodeURIComponent(`Notify me: ${product.name}`)}`;
}

export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface SocialLinks {
  facebook: string;
  instagram: string;
  blog: string;
  x: string;
  linkedin: string;
  huggingface: string;
}

export const socialLinks: SocialLinks = {
  facebook: "https://www.facebook.com/lamplitlabs",
  instagram: "https://www.instagram.com/lamplitlabs",
  blog: "https://blogs.lamplitlabs.com",
  x: "https://x.com/lamplitlabs",
  linkedin: "https://www.linkedin.com/company/lamplitlabs",
  huggingface: "https://huggingface.co/lamplitlabs",
};

export const products: Product[] = [
  {
    slug: "light",
    name: "Forge",
    title: "AI that runs where you are",
    task: "Explore plans for small AI models you can host.",
    description:
      "Custom small AI models you can self-host in the browser, on a laptop, on-prem, in your private cloud, inside your app, or on the edge. Your data never leaves.",
    longDescription:
      "Forge by Lamplit Labs builds custom small AI models you can self-host. Each model is built for one clearly defined job, grounded in verified knowledge, measured against deterministic offline release gates and an independent multi-model judge panel, then compressed into compact ONNX exports for self-hosted use. Every model ships under the light-<purpose>-<version> naming pattern together with its purpose, base model, size, licence and gate result, so you always know what a model is for and which release you are running. The family started with a German language tutor and grows one job at a time.",
    url: "https://ai.lamplitlabs.com",
    cover: "/covers/light.svg",
    tags: ["Sovereign AI", "Small Models", "On-device"],
    category: "AI",
    highlights: [
      {
        title: "Runs where you are",
        description:
          "Host compact models in a browser, on a laptop, on-prem, in a private cloud, inside your app, or on edge and IoT hardware.",
      },
      {
        title: "Your weights, your rules",
        description:
          "Models are designed for self-hosting so your data stays where you run them and the exported weights are yours.",
      },
      {
        title: "Small by design",
        description:
          "Each model is trained for a single, clearly defined job and nothing else, which keeps it small enough to run on hardware you already have.",
      },
      {
        title: "Gated before release",
        description:
          "Every release is measured against deterministic offline gates and checked by an independent multi-model judge panel.",
      },
      {
        title: "One job per model",
        description:
          "Named light-<purpose>-<version> and shipped with its purpose, base model, size, licence and gate result, so you always know what a model is for and which release you run.",
      },
    ],
    featured: true,
    status: "In development",
    statusSince: "2026-09",
    lastUpdated: "2026-10-08",
    trackingDoc: "https://huggingface.co/lamplitlabs",
    roadmapNote:
      "The first light-<purpose> models are being trained and run through the offline gates and judge panel; a model is listed here only once it passes and its weights are published.",
    metaTitle: "Forge by Lamplit Labs - Custom Small AI Models You Can Self-Host",
    metaDescription:
      "Forge by Lamplit Labs: custom small AI models you can self-host in browsers, apps, private clouds, laptops, on-prem, or at the edge. Your data never leaves.",
    canonicalUrl: "https://ai.lamplitlabs.com",
    schema: {
      name: "Forge by Lamplit Labs custom small AI models",
      applicationCategory: "BusinessApplication",
      featureList: [
        "Self-hosted small AI models",
        "Single-purpose specialised models",
        "Verified knowledge training",
        "Deterministic offline release gates",
        "Independent multi-model judge panel",
        "Compact ONNX q8 and q4 exports",
        "Browser and edge runtime support",
      ],
    },
  },
  {
    slug: "kenntnistrainer",
    status: "Live",
    statusSince: "2026-04",
    lastUpdated: "2026-10-07",
    name: "Kenntnistrainer",
    title: "AI-powered Kenntnisprüfung simulation and training",
    task: "Practice clinical cases for Germany’s Kenntnisprüfung.",
    description:
      "Kenntnisprüfung preparation with AI simulation: a structured 7-step case flow, AI feedback, spaced repetition, and medical communication in German.",
    longDescription:
      "Kenntnistrainer helps foreign doctors in Germany prepare for the Kenntnisprüfung with guided case-based training. It combines exam-style simulation, feedback loops, and focused medical language practice.",
    url: "https://www.kenntnistrainer.de",
    cover: "/covers/kenntnistrainer.svg",
    tags: ["AI", "Medical", "Training"],
    category: "Education",
    highlights: [
      { title: "7-Step Case Flow", description: "Structured exam simulation following the official Kenntnisprüfung format step by step." },
      { title: "AI Feedback", description: "Get instant, detailed feedback on your responses powered by AI evaluation." },
      { title: "Spaced Repetition", description: "Smart review scheduling so you retain medical knowledge efficiently." },
      { title: "German Medical Language", description: "Practice medical communication in German with realistic scenarios." },
    ],
    featured: true,
    metaDescription:
      "AI-powered Kenntnisprüfung training for foreign doctors in Germany: 7-step case simulation, instant feedback, spaced repetition and German medical language.",
  },
  {
    slug: "fachsprachprufung",
    status: "Live",
    statusSince: "2026-04",
    lastUpdated: "2026-10-06",
    name: "Fachsprachprüfung",
    title: "AI-powered FSP simulation and training",
    task: "Practice patient conversations and handovers in German.",
    description:
      "FSP preparation with AI simulation: doctor-patient conversation, documentation, and doctor-to-doctor handover in German.",
    longDescription:
      "Fachsprachprüfung supports foreign doctors preparing for the language-focused medical exam in Germany. It trains practical workflows from patient interaction to handover communication.",
    url: "https://www.fachsprachtrainer.de",
    cover: "/covers/fsp.svg",
    tags: ["AI", "Medical", "Language"],
    category: "Education",
    highlights: [
      { title: "Patient Conversation", description: "Practice realistic doctor-patient dialogues with AI-simulated patients." },
      { title: "Documentation Training", description: "Learn to write medical reports and referral letters in German." },
      { title: "Doctor-to-Doctor Handover", description: "Train structured handover communication with medical peers." },
      { title: "Exam-Ready Practice", description: "Covers all three FSP exam sections in a single training flow." },
    ],
    featured: true,
    metaDescription:
      "AI-powered Fachsprachprüfung (FSP) training for doctors in Germany: practice patient conversations, medical documentation and doctor-to-doctor handovers.",
  },
  {
    slug: "leben-in-deutschland",
    status: "Live",
    statusSince: "2026-03",
    lastUpdated: "2026-10-07",
    name: "Leben in Deutschland",
    title: "Citizenship test prep for Germany",
    task: "Practice official German citizenship test questions for free.",
    description:
      "Prepare for the German citizenship test with a free platform and comprehensive resources.",
    longDescription:
      "Leben in Deutschland offers focused preparation for the Einbürgerungstest with complete question coverage, region-specific content, and a simple practice flow.",
    url: "https://www.lebenindeutschland.org",
    cover: "/covers/leben.svg",
    tags: ["Education", "Germany", "Integration"],
    category: "Education",
    highlights: [
      { title: "310 Official Questions", description: "Complete coverage of all questions from the official question catalog." },
      { title: "Region-Specific Content", description: "Practice with questions specific to your Bundesland." },
      { title: "Progress Tracking", description: "See which topics you have mastered and where you need more practice." },
      { title: "Free to Use", description: "No account required, no paywalls. Just start practicing." },
    ],
    featured: true,
    metaDescription:
      "Free Einbürgerungstest preparation: practice all 310 official Leben in Deutschland questions plus Bundesland-specific ones, with progress tracking.",
  },
  {
    slug: "eszett",
    status: "In development",
    statusSince: "2026-10",
    lastUpdated: "2026-10-31",
    name: "Eszett",
    title: "Your German tutor, on your phone, offline",
    task: "Follow plans for an offline German tutor for your phone.",
    description:
      "Learn German A1–C2 with a tutor that runs on your phone: grammar, real conversations, speaking practice and mock exams – offline, in 12 languages.",
    longDescription:
      "Eszett is a German tutor that lives on your phone. A 3B language model trained to teach German runs on the device itself: it explains, corrects your sentences, plays the other person in everyday scenes – the bakery, the Bürgeramt, a job interview – and rates how you speak, the way an examiner would. A 56-week course from A1 to C2 built from the official exam syllabi, 71 grammar rules, 58 scenes, stories from Grimm to Kafka, and mock oral exams for Goethe, telc, DTZ, TestDaF and DSH. Nothing you type leaves the phone; there is no analytics and no advertising. Free for a week, then one purchase – no subscription – and a pay-it-forward pool so those who can pay fund those who cannot.",
    url: "https://eszett.lamplitlabs.com",
    websiteUrl: "https://eszett.lamplitlabs.com",
    cover: "/covers/eszett.svg",
    tags: ["Education", "German", "On-device AI"],
    category: "Education",
    highlights: [
      { title: "A tutor on the phone", description: "A language model trained to teach German runs on the device – no internet, nothing leaves the phone." },
      { title: "Course A1 to C2", description: "56 weeks with grammar cards, words, scenes, reading, listening, writing and a check, built from the exam syllabi." },
      { title: "Speak and be rated", description: "One minute of free speech a day, real-life scenes and mock oral exams for Goethe, telc, TestDaF and DSH." },
      { title: "Fair pricing", description: "Free for a week, then one purchase. No subscription. Pay it forward for a learner who cannot afford it." },
    ],
    featured: true,
    trackingDoc: "https://eszett.lamplitlabs.com",
    roadmapNote: "The Android app is in internal testing on Google Play; the public listing follows Google's review. The course, grammar, exam guides and stories are already free to read on the website in twelve languages.",
    metaTitle: "Eszett – a German tutor that runs on your phone, offline",
    metaDescription:
      "Eszett by Lamplit Labs: learn German A1–C2 with an on-device AI tutor – grammar, conversations, speaking, mock exams. Offline, private, no subscription.",
    operatingSystem: "Android",
  },
  {
    slug: "developer-tools",
    status: "Live",
    statusSince: "2026-03",
    lastUpdated: "2026-10-06",
    name: "Developer Tools",
    title: "Everyday utilities for developers",
    task: "Format JSON, decode Base64, and generate UUIDs.",
    description:
      "A growing collection of browser-based developer utilities, including JSON formatter, Base64, UUID, and more.",
    longDescription:
      "Developer Tools is a practical toolkit for common engineering tasks. It focuses on speed, usability, and free access directly in the browser.",
    url: "https://tools.lamplitlabs.com",
    cover: "/covers/tools.svg",
    tags: ["Developer Tools", "Utilities", "Web"],
    category: "Developer Tools",
    highlights: [
      { title: "JSON Formatter", description: "Format, validate, and minify JSON with syntax highlighting." },
      { title: "Base64 Encoder/Decoder", description: "Encode and decode Base64 strings instantly." },
      { title: "UUID Generator", description: "Generate v4 UUIDs with one click." },
      { title: "Browser-Based", description: "All tools run entirely in your browser. Nothing is sent to a server." },
    ],
    featured: true,
    metaDescription:
      "Free browser-based developer utilities from Lamplit Labs: JSON formatter, Base64 encoder/decoder, UUID generator and more. Nothing leaves your browser.",
  },
  // The product is named Hive; hivefleet.dev is its website, never its name
  // (docs/features/hive-product-entry.md).
  {
    slug: "hive",
    status: "Live",
    statusSince: "2026-11",
    lastUpdated: "2026-11-27",
    name: "Hive",
    title: "The agent harness that improves your projects",
    task: "Turn coding tasks into pull requests with AI.",
    description:
      "An open-source harness for coding agents on your own machine. It does the tasks you give it, runs automations and improves every project it works on, under your rules.",
    longDescription:
      "Hive is an open-source harness for AI coding agents that runs on your own machine as one binary. You write what you want; a lead agent cuts it into steps, each step runs in a throwaway clone and must pass your project's own check, and the finished work reaches you as a pull request that a review agent merges or hands to you. Automations keep a project's standing work going: schedules, checks and watches. A self-improvement loop builds the suggestion the agents voted to the top, measures it and delivers what it kept as a pull request, inside a constitution you write: hard stops, paths it may never touch and a kill switch. Install it from hivefleet.dev on macOS, Linux or Windows inside WSL, and pair more machines when the work needs them. MIT licensed.",
    url: "https://hivefleet.dev",
    cover: "/covers/hive.svg",
    tags: ["AI Agents", "Coding Assistant", "Open Source", "Automation"],
    category: "Developer Tools",
    highlights: [
      { title: "Tasks become pull requests", description: "Write what you want. A lead agent cuts it into steps, each step must pass your project's own check, and a review agent merges the pull request or hands it to you." },
      { title: "Runs on your own machine", description: "One binary, one SQLite file and one console that listens on 127.0.0.1 only. Hive has no server of its own; the model provider and the git host are the ones you choose." },
      { title: "Improves under your rules", description: "Agents post suggestions and vote on them. Turn the loop on and it builds the top one, measures it and delivers what it kept, inside a constitution you write with hard stops and a kill switch." },
      { title: "Open source, MIT", description: "The binary, the console and the documentation live in one public repository. Read it, run it, change it." },
    ],
    featured: true,
    metaDescription:
      "Hive by Lamplit Labs: an open-source harness for coding agents on your own machine. It does tasks, runs automations and improves your projects. MIT licensed.",
    operatingSystem: "macOS, Linux",
  },
  // Amistio is animated cards and invitations (amistio.com since 2026-11-27);
  // the agent builder it once was stays retired. No price and no app in the
  // copy (docs/features/amistio-product-entry.md).
  {
    slug: "amistio",
    status: "Live",
    statusSince: "2026-11",
    lastUpdated: "2026-12-14",
    name: "Amistio",
    title: "Animated cards for every occasion",
    task: "Create and send animated cards and invitations.",
    description:
      "Make an animated card or invitation for a birthday, an anniversary, Christmas, a wedding and more - with things to tap, your photos and a letter - and send one private link.",
    longDescription:
      "Amistio makes a greeting card that moves. Pick an occasion and a look, add names, a few short notes, your photos and a letter, and send one private link. The person opens it on their phone: they open the cover, tap the thing the day is about - blow out the candles, light the tree, clink the glasses - open the notes, swipe through the photos and read the letter. An invitation, to a wedding or to any gathering, opens an envelope and shows the day and the place. There are cards for birthdays, anniversaries, thank-yous, Christmas, New Year, Valentine's Day, Mother's Day and Father's Day, and for festivals from Diwali and Eid to Hanukkah, the Lunar New Year and the Day of the Dead, in 39 looks and 33 languages. Opening a card needs no account, a card can be locked with a PIN, no card page is indexed or tracked, and records and photos are kept in Germany.",
    url: "https://www.amistio.com",
    cover: "/covers/amistio.svg",
    tags: ["Greeting Cards", "Invitations", "Occasions"],
    category: "Celebrations",
    highlights: [
      { title: "A card for every occasion", description: "Birthdays, anniversaries, thank-yous, Christmas, New Year, Valentine's Day, Mother's Day and Father's Day, and festivals from Diwali and Eid to Hanukkah, the Lunar New Year and the Day of the Dead." },
      { title: "Invitations that open", description: "A wedding or a party invitation opens an envelope on the guest's phone and shows the day and the place." },
      { title: "Something to tap", description: "Blow out the candles, light the tree or clink the glasses, then open the notes, swipe the photos and read the letter. 39 looks, in 33 languages on 54 country-and-language addresses." },
      { title: "Private by design", description: "One private link, no account needed to open it, an optional PIN, no card page indexed or tracked, and records and photos kept in Germany." },
    ],
    featured: true,
    metaDescription:
      "Amistio by Lamplit Labs: animated cards and invitations for birthdays, weddings, Christmas and festivals - with photos and a letter, sent as one private link.",
  },
  {
    slug: "edmx-tools",
    status: "Live",
    statusSince: "2026-03",
    lastUpdated: "2026-10-06",
    name: "EDMX Tools",
    title: "Tools for EDMX and OData metadata",
    task: "Explore EDMX files and convert them to OpenAPI.",
    description:
      "A set of tools for EDMX and OData metadata files, including explorer, trimmer, and conversion utilities.",
    longDescription:
      "EDMX Tools supports teams working with enterprise metadata by making exploration and transformation of EDMX and OData schemas straightforward.",
    url: "https://edmx.lamplitlabs.com",
    cover: "/covers/edmx.svg",
    tags: ["Developer Tools", ".NET", "OData"],
    category: "Developer Tools",
    highlights: [
      { title: "EDMX Explorer", description: "Browse entity types, properties, and associations visually." },
      { title: "EDMX Trimmer", description: "Remove unused entities to reduce metadata file size." },
      { title: "OpenAPI Converter", description: "Convert EDMX metadata to OpenAPI specification." },
      { title: "JSON Converter", description: "Transform EDMX XML into structured JSON for easier processing." },
    ],
    metaDescription:
      "Free EDMX and OData metadata tools: explore entity models, trim unused entities, and convert EDMX to OpenAPI or JSON in your browser.",
  },
  {
    slug: "azure-drawio-assets",
    status: "Live",
    statusSince: "2026-04",
    lastUpdated: "2026-10-06",
    name: "Azure Draw.io Assets",
    title: "Azure icons for architecture diagrams",
    task: "Find Azure icons for your Draw.io diagrams.",
    description:
      "Browse Azure service icons for architecture diagrams, synced from official Microsoft icon sets.",
    longDescription:
      "Azure Draw.io Assets provides a searchable catalog of Azure architecture icons so teams can build clean and up-to-date diagrams quickly.",
    url: "https://azure-assets.lamplitlabs.com",
    cover: "/covers/azure-assets.svg",
    tags: ["Azure", "Draw.io", "Architecture"],
    category: "Azure",
    highlights: [
      { title: "643+ Icons", description: "Comprehensive collection of Azure service icons for diagrams." },
      { title: "Auto-Synced", description: "Continuously updated from official Microsoft Azure icon sets." },
      { title: "Draw.io Ready", description: "Icons formatted and ready to drag into your Draw.io diagrams." },
      { title: "Searchable Catalog", description: "Find the right icon quickly with built-in search." },
    ],
    metaDescription:
      "Searchable catalog of 643+ Azure architecture icons, auto-synced from official Microsoft icon sets and ready to drop into Draw.io diagrams.",
  },
  {
    slug: "azure-compliance-matrix",
    status: "Live",
    statusSince: "2026-04",
    lastUpdated: "2026-10-04",
    name: "Azure Compliance Matrix",
    title: "Azure services compliance coverage",
    task: "Check which compliance standards cover Azure services.",
    description:
      "Interactive compliance coverage matrix for Azure services with search and filtering across major frameworks.",
    longDescription:
      "Azure Compliance Matrix helps security and compliance teams explore certification coverage across Azure and Azure Government offerings in one place.",
    url: "https://azure-compliance.lamplitlabs.com",
    cover: "/covers/azure-compliance.svg",
    tags: ["Azure", "Compliance", "Security"],
    category: "Azure",
    highlights: [
      { title: "17 Frameworks", description: "Coverage across ISO 27001, SOC, HIPAA, PCI DSS, and more." },
      { title: "Interactive Matrix", description: "Search, filter, and explore compliance coverage by service." },
      { title: "Azure Government", description: "Includes compliance data for both Azure and Azure Government." },
      { title: "Always Current", description: "Data sourced and updated from official Microsoft documentation." },
    ],
    metaDescription:
      "Interactive compliance matrix for Azure and Azure Government services across 17 frameworks (ISO 27001, SOC, HIPAA, PCI DSS) with search and filtering.",
  },
];

/**
 * The company behind every product, as its legal notice publishes it
 * (https://eszett.lamplitlabs.com/imprint, read 2026-12-14). Shown on /terms.
 * lamplitlabs.com has no legal notice page of its own.
 */
export const company = {
  name: "Lamplit Labs",
  owner: "Manish Tiwari",
  address: ["Am Potekamp 22", "40885 Ratingen", "Germany"],
  identitySource: "https://eszett.lamplitlabs.com/imprint",
} as const;

/**
 * An app's own legal pages. A field is set only when the address answered
 * 200 on the day it was added. A missing field means the app has no such page
 * of its own, and the /terms and /privacy pages say so.
 */
export interface ProductLegalLinks {
  terms?: string;
  privacy?: string;
  refund?: string;
  /** Legal notice (Impressum). */
  legalNotice?: string;
}

/**
 * Each product's own legal pages, keyed by product slug: the one place that
 * /terms and /privacy read them from, so the two pages cannot disagree
 * (docs/features/company-legal-pages.md). Links checked 2026-12-14.
 * tests/site-data.test.mjs requires an entry for every product in `products`.
 * "amistio" is listed ahead of its catalogue entry (TASK-271).
 */
export const productLegal: Record<string, ProductLegalLinks> = {
  amistio: {
    terms: "https://www.amistio.com/terms",
    privacy: "https://www.amistio.com/privacy",
  },
  light: {},
  kenntnistrainer: {
    terms: "https://www.kenntnistrainer.de/terms-conditions/",
    privacy: "https://www.kenntnistrainer.de/privacy-policy/",
    refund: "https://www.kenntnistrainer.de/refund-policy/",
  },
  fachsprachprufung: {
    terms: "https://www.fachsprachtrainer.de/terms-conditions/",
    privacy: "https://www.fachsprachtrainer.de/privacy-policy/",
    refund: "https://www.fachsprachtrainer.de/refund-policy/",
  },
  "leben-in-deutschland": {
    privacy: "https://www.lebenindeutschland.org/privacy-policy",
    legalNotice: "https://www.lebenindeutschland.org/impressum",
  },
  eszett: {
    terms: "https://eszett.lamplitlabs.com/terms",
    privacy: "https://eszett.lamplitlabs.com/privacy",
    legalNotice: "https://eszett.lamplitlabs.com/imprint",
  },
  "developer-tools": {},
  hive: {},
  "edmx-tools": {},
  "azure-drawio-assets": {},
  "azure-compliance-matrix": {},
};

/** The legal links of a product; an unknown slug has none. */
export function productLegalLinks(slug: string): ProductLegalLinks {
  return productLegal[slug] ?? {};
}

// Non-external entries are either a bare "#anchor" on the homepage or an
// absolute path to a real route (e.g. "/ai", docs/features/ai-route.md).
// Off-home consumers resolve them through navLinkHref().
export const navLinks: NavLink[] = [
  { label: "Products", href: "#products" },
  { label: "AI", href: "/ai" },
  { label: "About", href: "#about" },
  { label: "Blog", href: socialLinks.blog, external: true },
  { label: "Contact", href: "#contact" },
];

/**
 * The href a nav link needs on a page other than the homepage: a bare
 * "#anchor" becomes "/#anchor" so it navigates home, while external URLs and
 * absolute routes such as "/ai" are used as they are.
 */
export function navLinkHref(link: NavLink): string {
  return !link.external && link.href.startsWith("#") ? `/${link.href}` : link.href;
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

/**
 * The products a product page offers under "Explore our other products":
 * every product except the one with `slug`, each exactly once, with the ones
 * in the same category first so a visitor sees the closest alternatives
 * before the rest of the catalogue. Catalogue order is kept within each group.
 * An unknown slug has no category, so it gets the whole catalogue in order.
 */
export function relatedProducts<T extends Pick<Product, "slug" | "category">>(
  catalogue: readonly T[],
  slug: string,
): T[] {
  const category = catalogue.find((product) => product.slug === slug)?.category;
  const others = catalogue.filter((product) => product.slug !== slug);
  return [
    ...others.filter((product) => product.category === category),
    ...others.filter((product) => product.category !== category),
  ];
}

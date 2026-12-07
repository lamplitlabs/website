/**
 * The people in the homepage hero's lamplit windows
 * (docs/features/homepage-lamplit-windows-hero.md).
 *
 * Each story is a situation one catalogue product is built for, tied to that
 * product by `slug`. The product's name and status are read from
 * lib/site-data.ts where the story is shown, never repeated here, so a story
 * cannot promise a product the catalogue does not hold.
 *
 * These are not testimonials: no names, no quotes, no figures.
 *
 * Plain data without imports, so tests/hero-stories.test.mjs can load it the
 * way tests/hero-copy.test.mjs loads lib/site-data.ts.
 */

export type HeroStoryScene =
  | "doctor"
  | "citizen"
  | "learner"
  | "developer"
  | "architect"
  | "team";

export interface HeroStory {
  /** Which drawing components/home/hero-windows.tsx shows in the window. */
  scene: HeroStoryScene;
  /** Slug of the catalogue product (lib/site-data.ts) this story belongs to. */
  slug: string;
  /** Who is behind the window, in two or three words. */
  who: string;
  /** What they are doing tonight, as one sentence. */
  line: string;
  /** Text alternative for the drawing. */
  picture: string;
}

/** How long one story stays in front before the next, in milliseconds. */
export const HERO_STORY_INTERVAL_MS = 7000;

export const heroStories: HeroStory[] = [
  {
    scene: "doctor",
    slug: "fachsprachprufung",
    who: "A doctor trained abroad",
    line: "rehearses a patient conversation in German before her medical language exam.",
    picture:
      "A doctor in a white coat sits at a laptop under a lamp, talking through a patient conversation.",
  },
  {
    scene: "citizen",
    slug: "leben-in-deutschland",
    who: "A new neighbour",
    line: "works through the citizenship test questions for his federal state after work, free of charge.",
    picture:
      "A man sits at a table with an open book under a hanging lamp, ticking off practice questions.",
  },
  {
    scene: "learner",
    slug: "eszett",
    who: "A German learner",
    line: "practises speaking with a tutor that runs on her phone, with or without a connection.",
    picture:
      "A woman wearing headphones speaks to the phone in her hand; the letter ß floats above it.",
  },
  {
    scene: "developer",
    slug: "hive",
    who: "A developer",
    line: "writes down what the project needs and reviews the pull request that comes back.",
    picture:
      "A developer seen from behind sits at a wide screen of code beside a desk lamp and a steaming mug.",
  },
  {
    scene: "architect",
    slug: "azure-compliance-matrix",
    who: "A cloud architect",
    line: "checks which Azure services a compliance framework covers before the design goes to review.",
    picture:
      "An architect stands at a wall chart and points at a grid that fills with ticks.",
  },
  {
    scene: "team",
    slug: "light",
    who: "A small team",
    line: "runs a specialised AI model on hardware it owns, so its data stays in the room.",
    picture:
      "Two colleagues sit across a table from a small glowing box, the model they host themselves.",
  },
];

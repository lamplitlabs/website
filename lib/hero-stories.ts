/**
 * The people in the homepage hero's photographs
 * (docs/features/homepage-photo-hero.md).
 *
 * Each story is a situation one catalogue product is built for, tied to that
 * product by `slug`. The product's name and status are read from
 * lib/site-data.ts where the story is shown, never repeated here, so a story
 * cannot promise a product the catalogue does not hold.
 *
 * These are not testimonials: no names, no quotes, no figures. The
 * photographs show models (sources and licences are listed in the feature
 * spec), and the page says so.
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
  /**
   * Names the photograph: public/people/hero-<scene>.webp (wide) and
   * public/people/hero-<scene>-phone.webp (square crop for phones).
   */
  scene: HeroStoryScene;
  /** Slug of the catalogue product (lib/site-data.ts) this story belongs to. */
  slug: string;
  /** The story's tab under the photograph: the group of people, in a word or two. */
  label: string;
  /** Who is in the photograph, in two or three words. */
  who: string;
  /** What they are doing, as one sentence that continues `who`. */
  line: string;
  /** Text alternative for the photograph. */
  picture: string;
  /**
   * Where the person stands in the wide photograph (CSS object-position), so
   * a window narrower than the photograph keeps them in view.
   */
  focus: string;
}

/** How long one story stays in front before the next, in milliseconds. */
export const HERO_STORY_INTERVAL_MS = 7000;

export const heroStories: HeroStory[] = [
  {
    scene: "doctor",
    slug: "fachsprachprufung",
    label: "Doctors",
    who: "A doctor trained abroad",
    line: "rehearses a patient conversation in German before her medical language exam.",
    picture:
      "A doctor in a white coat, a stethoscope around her neck, holds a clipboard and smiles.",
    focus: "70% 20%",
  },
  {
    scene: "citizen",
    slug: "leben-in-deutschland",
    label: "Future citizens",
    who: "A new neighbour",
    line: "works through the citizenship test questions for his federal state after work, free of charge.",
    picture:
      "A man sits at a desk beside an open laptop and writes in a notebook.",
    focus: "100% 15%",
  },
  {
    scene: "learner",
    slug: "eszett",
    label: "German learners",
    who: "A German learner",
    line: "practises speaking with a tutor that runs on her phone, with or without a connection.",
    picture:
      "A woman stands by a bright window and looks at the phone in her hand.",
    focus: "75% 45%",
  },
  {
    scene: "developer",
    slug: "hive",
    label: "Developers",
    who: "A developer",
    line: "writes down what the project needs and reviews the pull request that comes back.",
    picture:
      "A developer sits at a desk and talks through the code on the screen in front of him.",
    focus: "100% 45%",
  },
  {
    scene: "architect",
    slug: "azure-compliance-matrix",
    label: "Cloud architects",
    who: "A cloud architect",
    line: "checks which Azure services a compliance framework covers before the design goes to review.",
    picture:
      "A woman stands at a whiteboard and writes on it with a marker.",
    focus: "85% 35%",
  },
  {
    scene: "team",
    slug: "light",
    label: "Teams",
    who: "A small team",
    line: "runs a specialised AI model on hardware it owns, so its data stays in the room.",
    picture:
      "Two colleagues sit side by side and work on a laptop together.",
    focus: "100% 20%",
  },
];

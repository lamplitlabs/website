"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  FocusEvent,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
} from "react";
import { Pause, Play } from "lucide-react";
import { HERO_STORY_INTERVAL_MS, heroStories } from "@/lib/hero-stories";
import { getProductBySlug, isProductLive } from "@/lib/site-data";
import styles from "./hero-stories.module.css";

// A story whose product left the catalogue is not shown
// (tests/hero-stories.test.mjs fails the build before that happens).
const stories = heroStories.flatMap((story) => {
  const product = getProductBySlug(story.slug);
  return product ? [{ ...story, product }] : [];
});

const count = stories.length;

/**
 * The homepage hero: a photograph that fills the screen and changes with the
 * story in front (docs/features/homepage-photo-hero.md). `children` is what
 * stands on the photograph: the headline, the paragraph and the two buttons.
 *
 * The bars at the foot are a tab list and the caption is its panel. The story
 * moves on when the bar of the story in front has filled, so everything that
 * stops that bar stops the rotation: the pointer over the caption or the
 * bars, keyboard focus inside them, the pause button, a story the visitor
 * picked, and the reduced-motion setting, which switches the bar's animation
 * off in the stylesheet.
 */
export function HeroStories({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  // The story that was in front before this one: its photograph stays under
  // the new one while that fades in, so the picture never dips to black.
  const [previous, setPrevious] = useState<number | null>(null);
  // Photographs asked for so far. Only the first is in the exported HTML; the
  // next one is fetched while its neighbour is in front.
  const [reach, setReach] = useState<readonly number[]>([0]);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  const fetchPhoto = (...indexes: number[]) =>
    setReach((old) => {
      const missing = indexes.filter((index) => !old.includes(index));
      return missing.length > 0 ? [...old, ...missing] : old;
    });

  useEffect(() => {
    fetchPhoto(active, (active + 1) % count);
  }, [active]);

  if (count === 0) {
    return null;
  }

  const show = (index: number) => {
    if (index !== active) {
      setPrevious(active);
      setActive(index);
    }
  };

  // A story the visitor picked stays until they press play.
  const pick = (index: number) => {
    show(index);
    setPaused(true);
  };

  // Arrow keys move between the tabs (roving tabindex): the handler sits on
  // each tab, the only element in the tab list that can hold focus.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const steps: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: count - 1,
    };
    const target = steps[event.key];
    if (target === undefined) {
      return;
    }
    event.preventDefault();
    const next = ((target % count) + count) % count;
    pick(next);
    tabs.current[next]?.focus();
  };

  const onPointer = (inside: boolean) => (event: PointerEvent<HTMLDivElement>) => {
    // A finger leaves no "pointer left" behind, so only a mouse holds the story.
    if (event.pointerType === "mouse") {
      setHovered(inside);
    }
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setFocused(false);
    }
  };

  const photoState = (index: number) => {
    if (index === active) {
      return previous === null ? "still" : "front";
    }
    return index === previous ? "behind" : "off";
  };

  return (
    <div
      className={styles.hero}
      data-held={paused || hovered || focused}
      data-paused={paused}
      style={
        {
          "--story-ms": `${HERO_STORY_INTERVAL_MS}ms`,
          "--story-count": count,
        } as CSSProperties
      }
    >
      {/* The photographs are described in words in the caption below. */}
      <div className={styles.backdrop} aria-hidden="true">
        {stories.map((story, index) =>
          reach.includes(index) ? (
            <picture
              key={story.slug}
              className={styles.photo}
              data-state={photoState(index)}
            >
              <source
                media="(max-width: 767px)"
                srcSet={`/people/hero-${story.scene}-phone.webp`}
              />
              {/* next/image cannot pick a crop per screen, and the static
                  export serves images as they are (next.config.js). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/people/hero-${story.scene}.webp`}
                alt=""
                width={1920}
                height={1280}
                decoding="async"
                fetchPriority={index === 0 ? "high" : "low"}
                style={{ objectPosition: story.focus }}
              />
            </picture>
          ) : null,
        )}
        <div className={styles.shade} />
      </div>

      <div className={`${styles.layout} mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8`}>
        <div className={styles.copy}>{children}</div>

        <div
          className={styles.foot}
          onPointerEnter={onPointer(true)}
          onPointerLeave={onPointer(false)}
          onFocus={() => setFocused(true)}
          onBlur={onBlur}
        >
          <div
            role="tabpanel"
            id="hero-story-panel"
            aria-labelledby={`hero-story-tab-${active}`}
            aria-live={paused ? "polite" : "off"}
            className={styles.panel}
          >
            {/* Every story stands in the same place and only the one in front
                shows, so the caption is as tall as the longest story and the
                page does not move when the story changes. */}
            {stories.map((story, index) => (
              <div
                key={story.slug}
                aria-hidden={index === active ? undefined : true}
                className={`${styles.panelBody} ${index === active ? styles.shown : ""}`}
              >
                <p className="sr-only">{story.picture}</p>
                <p className={styles.sentence}>
                  <span className={styles.who}>{story.who}</span> {story.line}
                </p>
                <p className={styles.with}>
                  With{" "}
                  <Link href={`/products/${story.slug}`} className={styles.product}>
                    {story.product.name}
                  </Link>
                  , {isProductLive(story.product) ? "live now" : "in development"}.
                </p>
              </div>
            ))}
          </div>

          <div className={styles.rail}>
            <div
              role="tablist"
              aria-label="Who we build for"
              className={styles.tabs}
            >
              {stories.map((story, index) => (
                <button
                  key={story.slug}
                  ref={(node) => {
                    tabs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`hero-story-tab-${index}`}
                  aria-selected={index === active}
                  aria-controls="hero-story-panel"
                  tabIndex={index === active ? 0 : -1}
                  className={styles.tab}
                  onClick={() => pick(index)}
                  onKeyDown={onKeyDown}
                  onPointerEnter={() => fetchPhoto(index)}
                >
                  <span className={styles.bar} aria-hidden="true">
                    {index === active ? (
                      <span
                        key={active}
                        className={styles.progress}
                        onAnimationEnd={() => show((active + 1) % count)}
                      />
                    ) : null}
                  </span>
                  <span className={styles.label}>{story.label}</span>
                  <span className={styles.labelProduct}>
                    <span className="sr-only">, </span>
                    {story.product.name}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? "Play stories" : "Pause stories"}
              className={styles.pause}
            >
              {paused ? (
                <Play className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Pause className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

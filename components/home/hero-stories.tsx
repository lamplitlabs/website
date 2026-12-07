"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { CSSProperties, FocusEvent, KeyboardEvent, PointerEvent } from "react";
import { Pause, Play } from "lucide-react";
import { HeroWindow, HeroWindowDefs } from "@/components/home/hero-windows";
import { HERO_STORY_INTERVAL_MS, heroStories } from "@/lib/hero-stories";
import { getProductBySlug, isProductLive } from "@/lib/site-data";
import styles from "./hero-stories.module.css";

/** Windows per row of the wall; Up and Down move by this many. */
const COLUMNS = 3;

// A story whose product left the catalogue is not shown
// (tests/hero-stories.test.mjs fails the build before that happens).
const stories = heroStories.flatMap((story) => {
  const product = getProductBySlug(story.slug);
  return product ? [{ ...story, product }] : [];
});

/**
 * The hero's picture and its caption: six lit windows, one in front at a time
 * (docs/features/homepage-lamplit-windows-hero.md).
 *
 * The windows are a tab list and the caption is its panel. The story moves on
 * when the progress line under the caption has run out, so everything that
 * stops that line stops the rotation: the pointer over the wall or the
 * caption, keyboard focus inside them, the pause button, a story the visitor
 * picked, and the reduced-motion setting, which switches the line off in the
 * stylesheet.
 */
export function HeroStories() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  if (stories.length === 0) {
    return null;
  }

  // A story the visitor picked stays until they press play.
  const pick = (index: number) => {
    setActive(index);
    setPaused(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const count = stories.length;
    const steps: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      ArrowDown: active + COLUMNS,
      ArrowUp: active - COLUMNS,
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

  return (
    <div
      className={`${styles.stories} ${styles.frame}`}
      data-held={paused || hovered || focused}
      style={{ "--story-ms": `${HERO_STORY_INTERVAL_MS}ms` } as CSSProperties}
    >
      <HeroWindowDefs />

      <div
        className={styles.stories}
        onPointerEnter={onPointer(true)}
        onPointerLeave={onPointer(false)}
        onFocus={() => setFocused(true)}
        onBlur={onBlur}
      >
        <div
          role="tablist"
          aria-label="Who we build for"
          className={styles.facade}
          onKeyDown={onKeyDown}
        >
          {stories.map((item, index) => (
            <button
              key={item.slug}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`hero-story-tab-${index}`}
              aria-selected={index === active}
              aria-controls="hero-story-panel"
              aria-label={`${item.who}, ${item.product.name}`}
              tabIndex={index === active ? 0 : -1}
              className={styles.window}
              style={{ "--i": index } as CSSProperties}
              onClick={() => pick(index)}
            >
              <HeroWindow scene={item.scene} />
            </button>
          ))}
        </div>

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
              <p className="text-pretty font-display text-xl leading-snug sm:text-[1.375rem]">
                <span className="text-foreground">{story.who}</span>{" "}
                <span className="text-muted-foreground">{story.line}</span>
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                With{" "}
                <Link
                  href={`/products/${story.slug}`}
                  className="rounded-sm font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {story.product.name}
                </Link>
                , {isProductLive(story.product) ? "live now" : "in development"}.
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.controls}>
        <span className="text-xs tabular-nums text-muted-foreground" aria-hidden="true">
          {active + 1} / {stories.length}
        </span>
        <span className={styles.track} aria-hidden="true">
          <span
            key={active}
            className={styles.progress}
            onAnimationEnd={() => setActive((index) => (index + 1) % stories.length)}
          />
        </span>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? "Play stories" : "Pause stories"}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {paused ? (
            <Play className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Pause className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { millisecondsToMidnight, workbenchSeason, type Season } from "@/lib/workbench-season";
import { Decorations, Surprise } from "./workbench-art";
import styles from "./workbench.module.css";

const greetings: Record<Season, string> = {
  ordinary: "",
  christmas: "Merry Christmas!",
  "new-year": "Happy New Year!",
  valentine: "Happy Valentine’s Day!",
  halloween: "Happy Halloween!",
};

const discoveries: Record<Season, string> = {
  ordinary: "A shooting star crosses the window.",
  christmas: "A snowman peeks in through the window.",
  "new-year": "Extra fireworks light up the sky.",
  valentine: "A love letter appears on the desk.",
  halloween: "A little ghost appears at the window.",
};

export function Workbench() {
  // The static export has no idea which day it is for the visitor.
  const [season, setSeason] = useState<Season>("ordinary");
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      clearTimeout(timer);
      const now = new Date();
      setSeason(workbenchSeason(now));
      timer = setTimeout(refresh, millisecondsToMidnight(now));
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  const messages = [
    "The desk is quiet again.",
    discoveries[season],
    "A cat has joined the night shift.",
    "The laptop sends you a heart.",
  ];
  const step = taps % messages.length;
  return (
    <div className={styles.scene}>
      <button
        type="button"
        aria-label="Explore the Lamplit workbench for surprises"
        title="What’s hiding on the workbench?"
        className={styles.desk}
        onClick={() => setTaps((value) => value + 1)}
      >
        <svg aria-hidden="true" viewBox="0 0 560 320">
          <Decorations season={season} />
          {step > 0 && (
            <g key={step} className={styles.surprise}>
              <Surprise season={season} step={step} />
            </g>
          )}
        </svg>
      </button>
      <span className={styles.greeting}>{greetings[season]}</span>
      <span className="sr-only" role="status">{taps ? messages[step] : ""}</span>
    </div>
  );
}

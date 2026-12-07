import type { CSSProperties, ReactNode } from "react";
import type { HeroStoryScene } from "@/lib/hero-stories";
import styles from "./hero-stories.module.css";

/**
 * The drawings behind the hero's lit windows: one person at work under a lamp
 * per window (docs/features/homepage-lamplit-windows-hero.md).
 *
 * Flat shapes on a 100 x 110 canvas, no state. What moves carries the global
 * class "hw-move" beside its animation class, so the stylesheet can hold every
 * window still except the one in front, and all of them for visitors who ask
 * for reduced motion.
 */

const INK = "#171a2e";
const PAPER = "#fff6df";
const AMBER = "#ffd27a";
const TEAL = "#2f6f73";
const WOOD = "#4a2912";
const WOOD_EDGE = "#74472a";

const move = (animation: string) => `hw-move ${animation}`;
const nth = (n: number) => ({ "--n": n }) as CSSProperties;

/** Gradients shared by all six windows; rendered once beside them. */
export function HeroWindowDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute" }}
    >
      <defs>
        <radialGradient id="hw-glow">
          <stop offset="0" stopColor="#fff4d2" stopOpacity="0.95" />
          <stop offset="0.42" stopColor="#ffd27a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hw-screen">
          <stop offset="0" stopColor="#a9c8ff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#a9c8ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hw-shade" cx="50%" cy="46%" r="74%">
          <stop offset="0.5" stopColor="#2a1206" stopOpacity="0" />
          <stop offset="1" stopColor="#2a1206" stopOpacity="0.55" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Glow({ x, y, rx = 46, ry = 42 }: { x: number; y: number; rx?: number; ry?: number }) {
  return (
    <ellipse
      className={move(styles.glow)}
      cx={x}
      cy={y}
      rx={rx}
      ry={ry}
      fill="url(#hw-glow)"
    />
  );
}

/** A lamp hanging from the ceiling, with its pool of light. */
function Pendant({ x, drop = 27 }: { x: number; drop?: number }) {
  return (
    <g>
      <Glow x={x} y={drop + 24} />
      <line x1={x} y1="0" x2={x} y2={drop} stroke={INK} strokeWidth="1" />
      <path d={`M${x - 3} ${drop} h6 l5.5 8 h-17 z`} fill={INK} />
      <ellipse cx={x} cy={drop + 8} rx="7" ry="1.7" fill={PAPER} />
    </g>
  );
}

/** A head as two circles: hair behind, face in front. The offset between
    them says which way the person looks. */
function Head({
  x,
  y,
  skin,
  hair,
  look = 0,
}: {
  x: number;
  y: number;
  skin: string;
  hair: string;
  /** -1 looks left, 0 at us, 1 right. */
  look?: -1 | 0 | 1;
}) {
  return (
    <g>
      <rect x={x - 2.6} y={y + 4} width="5.2" height="7" fill={skin} />
      <circle cx={x - look * 1.4} cy={y - 1.6} r="8" fill={hair} />
      <circle cx={x + look * 1.2} cy={y + 1} r="6.7" fill={skin} />
    </g>
  );
}

/** Shoulders and body down to the bottom edge. */
function Body({ x, top, width = 30, fill }: { x: number; top: number; width?: number; fill: string }) {
  const half = width / 2;
  return (
    <path
      d={`M${x - half} 110 V${top + 13} c0 -8 5.5 -13 13 -13 h${width - 26} c7.5 0 13 5 13 13 V110 z`}
      fill={fill}
    />
  );
}

function Arm({ d, fill, hand, skin }: { d: string; fill: string; hand: [number, number]; skin: string }) {
  return (
    <g>
      <path d={d} stroke={fill} strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={hand[0]} cy={hand[1]} r="2.7" fill={skin} />
    </g>
  );
}

function Bubble({
  x,
  y,
  w,
  h,
  fill,
  tail,
  className,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  /** Where the tail's tip points, as a path that starts on the bubble's lower edge. */
  tail: string;
  /** The bubble's motion, wrapped in move() by the caller. */
  className: string;
  children: ReactNode;
}) {
  return (
    <g className={className}>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} />
      <path d={tail} fill={fill} />
      {children}
    </g>
  );
}

function Tick({ x, y, n, color = TEAL }: { x: number; y: number; n: number; color?: string }) {
  return (
    <path
      className={move(styles.mark)}
      style={nth(n)}
      d={`M${x - 3} ${y} l2.3 2.4 l4.3 -5.2`}
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

function Desk({ y }: { y: number }) {
  return (
    <g>
      <rect x="0" y={y} width="100" height={110 - y} fill={WOOD} />
      <rect x="0" y={y} width="100" height="2" fill={WOOD_EDGE} />
    </g>
  );
}

/* ── The six rooms ─────────────────────────────────────── */

function Doctor() {
  const skin = "#9a6442";
  const coat = "#f4efe3";
  return (
    <g>
      <rect width="100" height="110" fill="#b9753b" />
      <Pendant x={32} />
      <circle cx="26.5" cy="50.5" r="3.4" fill="#1d1626" />
      <Body x={37} top={64} fill={coat} />
      <Head x={37} y={54} skin={skin} hair="#1d1626" look={1} />
      <path d="M32.6 64.6 h8.8 l-4.4 7.4 z" fill={TEAL} />
      <path d="M31 66.5 q-3 11 3.5 14.5 q6 2 7 -5" stroke="#1f4d50" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <circle cx="41.5" cy="75.5" r="2.1" fill="#1f4d50" />
      <Desk y={87} />
      {/* The laptop, seen from the side. */}
      <path d="M67 86 L71.5 64.5 h2.2 L69.6 86 z" fill={INK} />
      <rect x="51" y="85" width="19" height="2" rx="1" fill="#2c3352" />
      <path d="M70.6 66 L50 60 L49 80 L67.4 84.5 z" fill="#cfe6ff" opacity="0.1" />
      <g className={move(styles.type)}>
        <Arm d="M46 73 Q52 81 57.5 84" fill={coat} hand={[58.5, 84.2]} skin={skin} />
      </g>
      <Bubble x={46} y={27} w={29} h={15} fill={PAPER} tail="M51 41.5 l-4.5 7 l10 -7 z" className={move(styles.sayA)}>
        <rect x="50.5" y="32" width="20" height="1.9" rx="0.95" fill="#b9753b" />
        <rect x="50.5" y="36.4" width="13" height="1.9" rx="0.95" fill="#b9753b" />
      </Bubble>
      <Bubble x={66} y={46.5} w={25} h={13} fill={AMBER} tail="M79 59 l-4.5 5.5 l-2.5 -5.5 z" className={move(styles.sayB)}>
        <rect x="70" y="50.6" width="17" height="1.9" rx="0.95" fill="#7a4310" />
        <rect x="70" y="54.6" width="10" height="1.9" rx="0.95" fill="#7a4310" />
      </Bubble>
    </g>
  );
}

function Citizen() {
  const skin = "#c98f62";
  const sweater = TEAL;
  return (
    <g>
      <rect width="100" height="110" fill="#b26e34" />
      <Pendant x={40} />
      {/* The question sheet on the wall. */}
      <rect x="66" y="29" width="25" height="33" rx="2" fill={PAPER} />
      {[0, 1, 2].map((row) => (
        <g key={row}>
          <rect x="69.5" y={34 + row * 9} width="6" height="6" rx="1.2" fill="none" stroke="#c9a25e" strokeWidth="0.9" />
          <rect x="78.5" y={36 + row * 9} width={row === 1 ? 7 : 9.5} height="1.9" rx="0.95" fill="#c9a25e" />
          <Tick x={72.7} y={37.4 + row * 9} n={row} />
        </g>
      ))}
      <Body x={40} top={66} width={32} fill={sweater} />
      <Head x={40} y={56} skin={skin} hair="#2a1c14" />
      <Desk y={89} />
      {/* The open book. */}
      <path d="M24 92.5 L40 88.5 V95 L24 99 Z" fill={PAPER} />
      <path d="M56 92.5 L40 88.5 V95 L56 99 Z" fill="#f3e3bd" />
      <path d="M27.5 94 l9.5 -2.4 M27.5 96.6 l9.5 -2.4 M52.5 94 l-9.5 -2.4" stroke="#c9a25e" strokeWidth="0.9" strokeLinecap="round" />
      <Arm d="M27 76 Q24 86 27.5 93.5" fill={sweater} hand={[28, 94.6]} skin={skin} />
      <g className={move(styles.type)}>
        <Arm d="M53 76 Q57 86 53 93" fill={sweater} hand={[52.4, 94.2]} skin={skin} />
      </g>
    </g>
  );
}

function Learner() {
  const skin = "#eabf98";
  const hair = "#5c2a1b";
  const top = "#a33b4a";
  return (
    <g>
      <rect width="100" height="110" fill="#b96f40" />
      {/* The floor lamp. */}
      <Glow x={17} y={52} rx={44} ry={42} />
      <line x1="17" y1="40" x2="17" y2="106" stroke={INK} strokeWidth="1.4" />
      <rect x="11" y="105" width="12" height="2.4" rx="1.2" fill={INK} />
      <path d="M10.5 29 h13 l3.5 12 h-20 z" fill="#ffe7b0" />
      {/* The armchair. */}
      <rect x="35" y="60" width="42" height="50" rx="11" fill="#21505a" />
      <rect x="29" y="88" width="13" height="22" rx="5" fill="#1a4049" />
      <rect x="70" y="88" width="13" height="22" rx="5" fill="#1a4049" />
      <rect x="45.5" y="54" width="21" height="22" rx="7" fill={hair} />
      <Body x={56} top={67} width={28} fill={top} />
      <Head x={56} y={56} skin={skin} hair={hair} look={1} />
      <path d="M47.2 55.5 a8.9 8.9 0 0 1 17.6 0" stroke={INK} strokeWidth="2" fill="none" />
      <rect x="45.2" y="53" width="3.8" height="7.6" rx="1.8" fill={INK} />
      <rect x="63" y="53" width="3.8" height="7.6" rx="1.8" fill={INK} />
      {/* The phone in her hand. */}
      <rect x="74.6" y="58" width="8.4" height="15" rx="1.8" fill={INK} />
      <rect x="75.8" y="59.6" width="6" height="11" rx="0.8" fill="#ffe9b5" />
      <Arm d="M67 78 Q79 92 78.6 76" fill={top} hand={[78.6, 74.6]} skin={skin} />
      {/* Her voice. */}
      <Bubble x={27} y={27} w={24} h={15} fill={PAPER} tail="M43 41.5 l5.5 7 l-10 -7 z" className={move(styles.sayA)}>
        {[0, 1, 2, 3, 4].map((bar) => (
          <rect
            key={bar}
            className={move(styles.bar)}
            style={nth(bar)}
            x={31.6 + bar * 3.4}
            y={30.2 + (bar % 2) * 1.6}
            width="1.9"
            height={8.6 - (bar % 2) * 1.6}
            rx="0.95"
            fill="#a33b4a"
          />
        ))}
      </Bubble>
      {/* The tutor's answer. */}
      <g className={move(styles.sayB)}>
        <circle cx="83" cy="42.5" r="8.6" fill={AMBER} />
        <path d="M79.5 50 l-1.5 6 l6 -5.2 z" fill={AMBER} />
        <text x="83" y="47" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="12.5" fontWeight="700" fill="#5b2d0a">
          ß
        </text>
      </g>
    </g>
  );
}

function Developer() {
  const lines: Array<[number, number, string]> = [
    [34, 22, AMBER],
    [38, 30, "#86d6cb"],
    [38, 17, "#ece5d3"],
    [42, 25, "#86d6cb"],
    [38, 12, AMBER],
    [34, 20, "#ece5d3"],
  ];
  return (
    <g>
      <rect width="100" height="110" fill="#7b4a28" />
      <Glow x={27} y={66} rx={32} ry={30} />
      <ellipse cx="58" cy="50" rx="48" ry="36" fill="url(#hw-screen)" />
      {/* The screen. */}
      <rect x="28" y="29" width="60" height="37" rx="2.4" fill="#0d1122" stroke="#39416a" strokeWidth="1.2" />
      {lines.map(([x, width, color], line) => (
        <rect
          key={line}
          className={move(styles.code)}
          style={nth(line)}
          x={x}
          y={34.4 + line * 4.9}
          width={width}
          height="2"
          rx="1"
          fill={color}
        />
      ))}
      <rect x="55" y="66" width="6" height="12" fill={INK} />
      <Desk y={79} />
      <rect x="46" y="77.4" width="24" height="2.2" rx="1.1" fill={INK} />
      {/* The desk lamp. */}
      <ellipse cx="12" cy="80" rx="6" ry="1.6" fill={INK} />
      <path d="M12 80 V63 L23 53.5" stroke={INK} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M20 49.5 L30 55.5 L27.5 62 L17 56 Z" fill={INK} />
      <path d="M27.8 61.4 L18 55.8" stroke={PAPER} strokeWidth="1.5" strokeLinecap="round" />
      {/* The mug. */}
      <rect x="83" y="72" width="8" height="8.4" rx="1.6" fill={PAPER} />
      <path d="M91 74 q3.4 0.4 3 3 q-0.4 1.8 -3 1.6" stroke={PAPER} strokeWidth="1.3" fill="none" />
      {[0, 1].map((wisp) => (
        <path
          key={wisp}
          className={move(styles.steam)}
          style={nth(wisp)}
          d={`M${85.4 + wisp * 3.4} 70 q-1.6 -2.4 0 -4.6 q1.6 -2.2 0 -4.4`}
          stroke={PAPER}
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {/* The developer, from behind. */}
      <Body x={55} top={82} width={38} fill="#2f5d4a" />
      <path d="M45.5 84 q9.5 7.5 19 0" stroke="#254b3b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g className={move(styles.breathe)}>
        <rect x="52.2" y="76" width="5.6" height="8" fill="#15111b" />
        <circle cx="55" cy="71" r="9" fill="#15111b" />
        <path d="M46 70.5 a9 9 0 0 1 18 0" stroke="#c85b3f" strokeWidth="2.2" fill="none" />
        <rect x="43.6" y="67" width="4" height="9" rx="1.9" fill="#c85b3f" />
        <rect x="62.4" y="67" width="4" height="9" rx="1.9" fill="#c85b3f" />
      </g>
    </g>
  );
}

function Architect() {
  const skin = "#6f4830";
  const blazer = "#24345c";
  const columns = [59.5, 71.5, 83.5];
  const rows = [44.2, 54.6, 65];
  // One cell in each of two rows stays open: a framework that does not
  // cover that service.
  const open = new Set(["1-2", "2-0"]);
  let drawn = 0;
  return (
    <g>
      <rect width="100" height="110" fill="#ba7b3f" />
      <Pendant x={22} />
      {/* The chart on the wall. */}
      <rect x="38" y="29" width="54" height="42" rx="2" fill={PAPER} />
      <path d="M38 31 a2 2 0 0 1 2 -2 h50 a2 2 0 0 1 2 2 v7 h-54 z" fill="#f0d7a2" />
      <path d="M53.5 29 v42 M65.5 29 v42 M77.5 29 v42 M38 49.4 h54 M38 59.8 h54" stroke="#dcbd7e" strokeWidth="0.7" />
      {rows.map((y) => (
        <rect key={y} x="41" y={y - 1} width="9" height="1.9" rx="0.95" fill="#c9a25e" />
      ))}
      {columns.map((x) => (
        <rect key={x} x={x - 3.5} y="32.6" width="7" height="1.9" rx="0.95" fill="#b58a45" />
      ))}
      {rows.flatMap((y, row) =>
        columns.map((x, column) =>
          open.has(`${row}-${column}`) ? (
            <rect key={`${row}-${column}`} x={x - 2.4} y={y - 0.8} width="4.8" height="1.6" rx="0.8" fill="#d9b877" />
          ) : (
            <Tick key={`${row}-${column}`} x={x - 0.4} y={y + 0.2} n={drawn++} />
          ),
        ),
      )}
      {/* A cabinet and a plant. */}
      <rect x="44" y="91" width="50" height="19" fill={WOOD} />
      <rect x="44" y="91" width="50" height="2" fill={WOOD_EDGE} />
      <path d="M79 91 l1.4 -7.5 h7.2 l1.4 7.5 z" fill="#c85b3f" />
      <path d="M84 84 q-7 -5 -5.5 -12 q5.5 3 5.5 12 q0.5 -10 6.5 -13 q1.5 8 -6.5 13" fill="#2f6f4d" />
      <Body x={23} top={72} width={31} fill={blazer} />
      <path d="M18.8 72.6 h8.4 l-4.2 7.6 z" fill={PAPER} />
      <Head x={23} y={58} skin={skin} hair="#15111b" look={1} />
      <g className={move(styles.breathe)}>
        <Arm d="M35 80 Q42 76 45.5 64" fill={blazer} hand={[45.9, 62.4]} skin={skin} />
      </g>
    </g>
  );
}

function Team() {
  const left = { skin: "#eec8a4", hair: "#c9a14e", top: "#2a6f7f" };
  const right = { skin: "#7a4f33", hair: "#15111b", top: "#c85b3f" };
  return (
    <g>
      <rect width="100" height="110" fill="#b26e34" />
      <Pendant x={50} />
      <rect x="13.4" y="56" width="8" height="13" rx="3.6" fill={left.hair} />
      <Body x={23} top={70} width={29} fill={left.top} />
      <Head x={23} y={59} skin={left.skin} hair={left.hair} look={1} />
      <Body x={77} top={68} width={29} fill={right.top} />
      <Head x={77} y={57} skin={right.skin} hair={right.hair} look={-1} />
      {/* The table. */}
      <rect x="6" y="85" width="88" height="3.4" rx="1.2" fill={WOOD_EDGE} />
      <rect x="6" y="88.4" width="88" height="21.6" fill={WOOD} />
      {/* The model they host themselves. */}
      {[0, 1].map((ring) => (
        <circle
          key={ring}
          className={move(styles.ring)}
          style={nth(ring)}
          cx="50"
          cy="76.6"
          r="5"
          fill="none"
          stroke={AMBER}
          strokeWidth="0.9"
        />
      ))}
      <rect x="42" y="68.4" width="16" height="16.6" rx="2.4" fill={INK} />
      <circle cx="50" cy="76.6" r="2.4" fill={AMBER} />
      <path d="M45 81.6 h10" stroke="#39416a" strokeWidth="0.9" strokeLinecap="round" />
      <Arm d="M33 80 Q36.5 84.5 39 83.4" fill={left.top} hand={[39.3, 83]} skin={left.skin} />
      <Arm d="M67 78 Q63.5 84 61 83.2" fill={right.top} hand={[60.6, 83]} skin={right.skin} />
    </g>
  );
}

const rooms: Record<HeroStoryScene, () => ReactNode> = {
  doctor: Doctor,
  citizen: Citizen,
  learner: Learner,
  developer: Developer,
  architect: Architect,
  team: Team,
};

/** One lit window. The drawing is described in words by the story beside it. */
export function HeroWindow({ scene }: { scene: HeroStoryScene }) {
  const Room = rooms[scene];
  return (
    <svg
      viewBox="0 0 100 110"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <Room />
      <rect width="100" height="110" fill="url(#hw-shade)" />
      {/* The window's crossbar. */}
      <rect x="0" y="18.4" width="100" height="2.2" fill="#0a0c18" />
    </svg>
  );
}

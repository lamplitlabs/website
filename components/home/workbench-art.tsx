import type { Season } from "@/lib/workbench-season";

const lights = ["#f69b83", "#95d9ba", "#ffcf71"];

function Christmas() {
  return (
    <>
      <path d="M22 7Q158 85 278 7Q398 85 533 7" stroke="#82694b" fill="none" />
      {Array.from({ length: 13 }, (_, i) => (
        <ellipse key={i} cx={38 + i * 40} cy={16 + 35 * Math.abs(Math.sin(i * Math.PI / 6))}
          rx="4" ry="6" fill={lights[i % 3]} />
      ))}
      {/* A cap on the lamp and a present at its base. */}
      <g transform="rotate(-29 184 65)" fill="#ffecd0">
        <path d="M150 58Q187-4 221 52L194 43Z" fill="#b63d33" />
        <rect x="147" y="49" width="58" height="14" rx="7" />
        <circle cx="221" cy="52" r="9" />
      </g>
      <g transform="translate(48 234)">
        <rect width="36" height="29" fill="#b43c36" />
        <path d="M18 0v29M0 9h36M18 0q-19-17-15-4T18 0q19-17 15-4T18 0" fill="none" stroke="#ffd68d" strokeWidth="3" />
      </g>
      {Array.from({ length: 90 }, (_, i) => (
        <circle key={i} cx={16 + (i * 103) % 534} cy={14 + (i * 71) % 252}
          r={1 + (i % 3) * 0.55} fill="#b3d3ef" opacity=".78" />
      ))}
      <g transform="translate(440 181)">
        <path d="M0-79-27-37H-16L-35-14H-21L-44 7H44L21-14H35L16-37H27Z" fill="#214d43" stroke="#69ba90" strokeWidth="1.6" />
        <path d="M0-95 3-87 12-87 5-81 7-73 0-78-7-73-5-81-12-87-3-87Z" fill="#ffcf60" />
        <path d="M-15-54Q2-42 18-50M-24-27Q0-10 24-27" fill="none" stroke="#fbd288" />
        {[[0,-63],[-13,-36],[5,-28],[-24,0],[21,-18],[3,-9],[15,-45]].map(([x,y], i) => (
          <circle key={x} r="3.5" cx={x} cy={y} fill={i % 2 ? "#ff7962" : "#ffd77a"} />
        ))}
      </g>
    </>
  );
}

function Firework({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={color}>
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`rotate(${22.5 * i})`}>
          <path d={i % 2 ? "M0-7v-11" : "M0-10v-18"} stroke={color} strokeWidth="2.5" />
          <circle cy={i % 2 ? -22 : -34} r="1.8" />
        </g>
      ))}
    </g>
  );
}

function Heart() {
  return <path d="M0 14C-38-10-9-25 0-10C9-25 38-10 0 14" fill="#f27883" />;
}

export function Decorations({ season }: { season: Season }) {
  switch (season) {
    case "christmas": return <Christmas />;
    case "new-year": return (
      <>
        <Firework x={440} y={91} color="#f5ae45" />
        <Firework x={295} y={61} color="#7dc6b9" />
        <Firework x={77} y={67} color="#db87a3" />
        {Array.from({ length: 42 }, (_, i) => (
          <rect key={i} transform={`translate(${34 + (i * 103) % 485} ${15 + (i * 71) % 220}) rotate(${i * 35})`}
            width="4" height="8" fill={lights[i % 3]} />
        ))}
      </>
    );
    case "valentine": return (
      <>
        <path d="M35 21Q272 96 525 21" stroke="#bc6577" strokeWidth="2" fill="none" />
        {[25, 41, 53, 58, 55, 45, 28].map((y, i) => (
          <g key={i} transform={`translate(${50 + i * 76} ${y}) scale(.72)`}><Heart /></g>
        ))}
        <g transform="translate(151 246) scale(.5)"><Heart /></g>
      </>
    );
    case "halloween": return (
      <>
        <path d="M167 62 156 13 202 4 180 24 201 49Z" fill="#583971" stroke="#bf93d2" strokeWidth="2" />
        <path d="M152 69 208 40" stroke="#9762bc" strokeWidth="9" strokeLinecap="round" />
        <path d="M445 173q-6-14 8-23" stroke="#68a77b" fill="none" strokeWidth="6" />
        <ellipse cx="442" cy="188" rx="36" ry="24" fill="#ed8b2d" />
        <path d="m420 186 8-12 8 12zm26 0 8-12 8 12zm-24 6 10 3 4-3 5 5 6-5 5 3 10-3q-20 25-40 0" fill="#412134" />
        <path d="M285 75q-10-28-42-21 19 9 16 26 19-8 26 9 6-17 26-9-4-16 16-26-32-7-42 21" fill="#9762bc" />
      </>
    );
    default: return null;
  }
}

export function Surprise({ season, step }: { season: Season; step: number }) {
  if (step === 2) return (
    <g transform="translate(370 240)" fill="#3b3031" stroke="#ffbd74" strokeWidth="2">
      <path d="M-16 23q-12-25 0-44l-3-24 14 10h14l12-10-1 23q16 22 3 45Z" />
      <path d="M21 23q39 0 17-18T50-11" fill="none" strokeWidth="5" />
      <path d="M-11-21q4-6 8 0m9 0q4-6 8 0M0-16h4l-2 2Z" />
    </g>
  );
  if (step === 3) return (
    <g transform="translate(283 200) skewX(-10)">
      <rect x="-53" y="-43" width="110" height="86" fill="#121314" />
      <g transform="scale(2)"><Heart /></g>
    </g>
  );
  switch (season) {
    case "christmas": return (
      <g transform="translate(372 101)" fill="#d6ecf6" stroke="#48708b">
        <circle cy="28" r="20" /><circle r="15" />
        <path d="M-16 16h31m-7 1 9 17" stroke="#be4549" strokeWidth="6" />
        <path d="M0 1 13 5 0 6Z" fill="#f48316" stroke="none" />
        <circle cx="-6" cy="-3" r="2" fill="black" /><circle cx="5" cy="-3" r="2" fill="black" />
        <path d="M-18-12h36m-27-3v-14h17v14" fill="#27313a" strokeWidth="4" />
      </g>
    );
    case "new-year": return <><Firework x={368} y={102} color="#ef7680" /><Firework x={230} y={125} color="#f6af54" /></>;
    case "valentine": return (
      <g transform="translate(88 238) rotate(-12)">
        <rect x="-38" y="-20" width="76" height="42" fill="#ffe5cb" />
        <path d="M-38-20 0 8 38-20" fill="none" stroke="#b56b5a" strokeWidth="2" />
        <g transform="scale(.6)"><Heart /></g>
      </g>
    );
    case "halloween": return (
      <g transform="translate(415 83)" fill="#efeaff" stroke="#896c9a" strokeWidth="2">
        <path d="M-28 35V0a28 28 0 0 1 56 0v35l-14-9-14 9-14-9Z" />
        <path d="M-10-3v10m20-10v10" stroke="#3d3351" strokeWidth="6" strokeLinecap="round" />
      </g>
    );
    default: return <path d="M365 64 438 97 450 86 448 100 463 107 446 109 440 123 436 108Z" fill="#ffba58" />;
  }
}

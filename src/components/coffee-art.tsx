// Drawings of a coffee, made from its row.
import type { Coffee } from "../generated/roastery.as";

const LEVELS = [1, 2, 3, 4, 5];

/** A roast level, 1 light to 5 dark, as dots. */
export function RoastDots({ level }: { level: number }) {
  return (
    <span className="roast" role="img" aria-label={`Roast ${level} of 5`}>
      {LEVELS.map((dot) => (
        <b key={dot} className={dot <= level ? "on" : undefined} />
      ))}
    </span>
  );
}

/** The colours of the bag's sticker by process: washed caramel, natural white, honey amber, anaerobic ink. */
const STICKERS: Record<string, [fill: string, ink: string]> = {
  W: ["fill-primary-700", "fill-white"],
  N: ["fill-white", "fill-primary-700"],
  H: ["fill-warn-500", "fill-warn-900"],
  A: ["fill-neutral-900", "fill-white"],
};

/** Its bag: the sticker carries the origin's code in the process's colour, and five beans show the roast. */
export function CoffeeBag({ coffee }: { coffee: Pick<Coffee, "origin_code" | "process_code" | "roastLevel"> }) {
  const [fill, ink] = STICKERS[coffee.process_code] ?? ["fill-white", "fill-neutral-600"];
  return (
    <svg className="coffee-bag" viewBox="0 0 30 38" aria-hidden="true">
      <path d="M3.5 6h23l1.6 29.2a2 2 0 0 1-2 2.1H3.9a2 2 0 0 1-2-2.1z" className="fill-secondary-400" />
      <rect x="3" y="1.5" width="24" height="5.5" rx="1.2" className="fill-secondary-700" />
      <path d="M5 4.25h20" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.7" strokeDasharray="1.2 1" />
      <circle cx="15" cy="18.5" r="8" stroke="#fff" strokeOpacity="0.9" className={fill} />
      <text x="15" y="18.6" className={ink}>
        {coffee.origin_code}
      </text>
      {LEVELS.map((bean) => (
        <ellipse
          key={bean}
          cx={6 + bean * 3}
          cy="31.5"
          rx="1.05"
          ry="1.45"
          className="fill-secondary-900"
          fillOpacity={bean <= coffee.roastLevel ? 0.9 : 0.22}
        />
      ))}
    </svg>
  );
}

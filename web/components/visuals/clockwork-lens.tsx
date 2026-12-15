import { useId } from "react";

// The original home artwork is the single source for every mechanical visual.
// Fixed housing + independently rotating, clipped wheel faces: no zoom or orbit.
const wheels = [
  {
    x: 924,
    y: 158,
    r: 38,
    seconds: 20,
    reverse: false,
  },
  {
    x: 850,
    y: 220,
    r: 43,
    seconds: 26,
    reverse: true,
  },
  {
    x: 1037,
    y: 192,
    r: 58,
    seconds: 30,
    reverse: true,
  },
  {
    x: 1120,
    y: 278,
    r: 40,
    seconds: 22,
    reverse: false,
  },
  {
    x: 1090,
    y: 392,
    r: 55,
    seconds: 28,
    reverse: true,
  },
  {
    x: 998,
    y: 496,
    r: 48,
    seconds: 26,
    reverse: false,
  },
  {
    x: 882,
    y: 479,
    r: 29,
    seconds: 18,
    reverse: true,
  },
  {
    x: 806,
    y: 389,
    r: 31,
    seconds: 19,
    reverse: false,
  },
  {
    x: 773,
    y: 278,
    r: 24,
    seconds: 16,
    reverse: true,
  },
  {
    x: 927,
    y: 316,
    r: 79,
    seconds: 55,
    reverse: false,
  },
];
export function ClockworkLens({
  className = "",
  locale = "fr",
  preserveAspectRatio = "xMidYMid meet",
}: {
  className?: string;
  locale?: "fr" | "en";
  preserveAspectRatio?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={`lsv-mechanism ${className}`}
      viewBox="650 0 600 640"
      preserveAspectRatio={preserveAspectRatio}
      role="img"
      aria-label={
        locale === "en"
          ? "Le Studio Viral golden mechanism: rotating gears and lens"
          : "Mécanisme doré du Studio Viral : engrenages et lentille en rotation"
      }
    >
      <defs>
        {wheels.map((wheel, index) => (
          <clipPath id={`${id}-wheel-${index}`} key={index}>
            <circle cx={wheel.x} cy={wheel.y} r={wheel.r} />
          </clipPath>
        ))}
      </defs>
      <image href="/images/hero-clockwork.png" width="1376" height="768" />
      {wheels.map((wheel, index) => (
        <g clipPath={`url(#${id}-wheel-${index})`} key={index}>
          <image
            className="lsv-mechanism__wheel"
            href="/images/hero-clockwork.png"
            width="1376"
            height="768"
            style={{
              transformOrigin: `${wheel.x}px ${wheel.y}px`,
              animationDuration: `${wheel.seconds}s`,
              animationDirection: wheel.reverse ? "reverse" : "normal",
            }}
          />
        </g>
      ))}
    </svg>
  );
}

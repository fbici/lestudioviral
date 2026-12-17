import { useId } from "react";
import type { Locale } from "../lib/i18n";
// Light drawn around the working mechanism, not floating template cards.
export function StudioSignals({ locale }: { locale: Locale }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className="studio-light-composition" aria-hidden="true">
      <svg viewBox="0 0 640 640" className="studio-light-orbit">
        <defs>
          <linearGradient id={`spectrum-${id}`} x1="0" x2="1">
            <stop stopColor="#f9d67c" />
            <stop offset=".48" stopColor="#fff4d2" />
            <stop offset="1" stopColor="#b6cfce" />
          </linearGradient>
        </defs>
        <ellipse
          cx="320"
          cy="335"
          rx="280"
          ry="175"
          transform="rotate(-32 320 335)"
          fill="none"
          stroke={`url(#spectrum-${id})`}
          strokeWidth="1"
          strokeDasharray="260 35 4 35"
        />
        <ellipse
          cx="320"
          cy="335"
          rx="250"
          ry="260"
          fill="none"
          stroke="#f3cf7a"
          strokeOpacity=".28"
          strokeDasharray="2 13"
        />
        <g className="studio-light-orbit__spark">
          <circle cx="88" cy="413" r="5" fill="#fff3c9" />
          <circle
            cx="88"
            cy="413"
            r="13"
            fill="none"
            stroke="#efd28b"
            strokeOpacity=".4"
          />
        </g>
        <path
          d="M490 77h45v45M92 540H47v-45"
          fill="none"
          stroke="#e8c572"
          strokeWidth="2"
        />
        <g className="studio-exposure-strip">
          {Array.from({ length: 11 }, (_, i) => (
            <rect
              key={i}
              x={112 + i * 35}
              y="575"
              width="22"
              height={9 + (i % 4) * 5}
              rx="2"
              fill={`url(#spectrum-${id})`}
              opacity={0.3 + (i % 4) * 0.18}
            />
          ))}
        </g>
      </svg>
      <span className="studio-light-caption">
        {locale === "en" ? "Image. Sound. Stories." : "Image. Son. Histoires."}
      </span>
    </div>
  );
}

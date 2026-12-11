import {
  FEATURE_CANVAS,
  featureBubbles,
  featureLinks,
  featureNotes,
  featureTones,
} from "@/features/landing-page/components/features/features-content"
import { FeatureIcon } from "@/features/landing-page/components/features/feature-icons"

/** The overlapping numbered bubbles and the notes around them. */

const ink = "#3a2d78"
const muted = "#6a628f"

export function FeatureCluster() {
  return (
    <div
      className="relative"
      style={{ width: FEATURE_CANVAS.width, height: FEATURE_CANVAS.height }}
    >
      <div
        aria-hidden
        className="absolute top-[58%] left-1/2 h-24 w-[620px] -translate-x-1/2 rounded-full bg-[#c5bff0]/50 blur-3xl"
      />
      <svg
        viewBox={`0 0 ${FEATURE_CANVAS.width} ${FEATURE_CANVAS.height}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        {featureLinks.map((points) => (
          <g key={points.map((point) => point.join(",")).join(" ")}>
            <polyline
              points={points.map((point) => point.join(",")).join(" ")}
              fill="none"
              stroke="#ddd7f2"
              strokeWidth="1.5"
            />
            <circle
              cx={points[points.length - 1][0]}
              cy={points[points.length - 1][1]}
              r="5"
              fill="#ffffff"
              stroke="#e4def6"
            />
          </g>
        ))}
      </svg>

      {featureBubbles.map((bubble) => (
        <div
          key={bubble.number}
          className="group absolute hover:z-20"
          style={{
            left: bubble.x,
            top: bubble.y,
            width: bubble.size,
            zIndex: bubble.z,
            transform: "translate(-50%, -50%)",
          }}
        >
          <div
            className="feature-bubble grid aspect-square w-full place-items-center rounded-full"
            style={{
              background: featureTones[bubble.tone],
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.9), 0 22px 36px rgba(130,120,200,0.28)",
            }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-[7%] rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.9), transparent 46%)",
              }}
            />
            <span
              className="relative font-medium tracking-tight"
              style={{
                fontSize: bubble.size * 0.32,
                color: bubble.tone === "pale" ? "#8d78c8" : "#ffffff",
              }}
            >
              {bubble.number}
            </span>
          </div>
        </div>
      ))}

      {featureNotes.map((note) => (
        <div key={note.title}>
          <div className="absolute z-10" style={{ left: note.iconX, top: note.iconY }}>
            <FeatureIcon name={note.icon} />
          </div>
          <div
            className="absolute z-10"
            style={{ left: note.textX, top: note.textY, width: note.textW }}
          >
            <p className="text-[15px] leading-tight font-bold" style={{ color: ink }}>
              {note.title}
            </p>
            <p className="mt-1 text-[13px] leading-snug" style={{ color: muted }}>
              {note.body}
            </p>
          </div>
        </div>
      ))}

      <style>{`
        .feature-bubble { position: relative; }
        .feature-bubble:hover {
          animation: feature-bubble-zoom 0.85s ease-in-out infinite;
          z-index: 8;
        }
        @keyframes feature-bubble-zoom {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }
        @media (prefers-reduced-motion: reduce) {
          .feature-bubble:hover { animation: none; }
        }
      `}</style>
    </div>
  )
}

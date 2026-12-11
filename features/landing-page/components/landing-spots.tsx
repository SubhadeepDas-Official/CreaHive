import type { CSSProperties } from "react"

/** Soft neon dots, bubbles, and patches behind the landing sections. */

const colors = ["#c8f41b", "#d7a6ff", "#ffb3e0", "#8fd8ff"] as const

type SpotKind = "dot" | "bubble" | "patch"

type Spot = {
  top: number
  side: "left" | "right"
  inset: number
  size: number
  color: (typeof colors)[number]
  kind: SpotKind
}

/** A fixed scatter so the spots stay in the same places on every load. */
function spots(): Spot[] {
  const list: Spot[] = []
  for (let index = 0; index < 52; index += 1) {
    const kind: SpotKind = index % 5 === 0 ? "patch" : index % 2 === 0 ? "bubble" : "dot"
    const size =
      kind === "dot" ? 7 + (index % 4) * 5 : kind === "bubble" ? 26 + (index % 5) * 18 : 54 + (index % 4) * 28
    list.push({
      top: 40 + index * 170 + (index % 3) * 24,
      side: index % 2 === 0 ? "left" : "right",
      inset: 3 + ((index * 11) % 28),
      size,
      color: colors[index % colors.length],
      kind,
    })
  }
  return list
}

/** Neon color spots for the full landing page. They do not receive clicks. */
export function LandingSpots() {
  return (
    <div
      className="landing-spots"
      aria-hidden
      style={{ position: "absolute", inset: 0, zIndex: 1, overflow: "hidden", pointerEvents: "none" }}
    >
      {spots().map((spot, index) => (
        <span
          key={`${spot.kind}-${index}`}
          className={spot.kind === "patch" ? "landing-spot landing-spot-patch" : "landing-spot"}
          style={spotStyle(spot)}
        />
      ))}
    </div>
  )
}

function spotStyle(spot: Spot): CSSProperties {
  const opacity = spot.kind === "dot" ? 0.9 : spot.kind === "bubble" ? 0.55 : 0.42
  return {
    position: "absolute",
    top: spot.top,
    [spot.side]: `${spot.inset}%`,
    width: spot.size,
    height: spot.kind === "patch" ? Math.round(spot.size * 0.72) : spot.size,
    borderRadius: spot.kind === "patch" ? "46% 54% 40% 60%" : "999px",
    background: spot.color,
    opacity,
    filter: spot.kind === "patch" ? "blur(12px)" : undefined,
    boxShadow: spot.kind === "bubble" ? "inset 0 0 0 6px rgba(255,255,255,0.35)" : undefined,
  }
}

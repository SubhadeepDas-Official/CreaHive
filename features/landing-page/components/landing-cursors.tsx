import type { CSSProperties } from "react"

/** Copies of the hero pointer, scattered behind the landing sections. */

const colors = ["#bbfa05", "#5ad0ff", "#ff3b4a"] as const

type CursorMark = {
  top: number
  side: "left" | "right"
  inset: number
  size: number
  color: (typeof colors)[number]
  rotate: number
  flip: boolean
}

const sizes = [44, 64, 88, 112]
const turns = [-32, -14, 8, 22, -48, 16, -6, 36]

/** Fixed places so the pointers stay put on every load. */
function cursors(): CursorMark[] {
  const list: CursorMark[] = []
  for (let index = 0; index < 16; index += 1) {
    list.push({
      top: 280 + index * 560 + (index % 3) * 36,
      side: index % 2 === 0 ? "left" : "right",
      inset: 1 + ((index * 5) % 9),
      size: sizes[index % sizes.length],
      color: colors[index % colors.length],
      rotate: turns[index % turns.length],
      flip: index % 4 === 0,
    })
  }
  return list
}

const pointerMask = "url(/marketing/hero-cursor.png)"

/** Colored pointers for the full landing page. They do not receive clicks. */
export function LandingCursors() {
  return (
    <div
      className="landing-cursors"
      aria-hidden
      style={{ position: "absolute", inset: 0, zIndex: 1, overflow: "hidden", pointerEvents: "none" }}
    >
      {cursors().map((mark, index) => (
        <span key={`${mark.color}-${index}`} className="landing-cursor" style={cursorStyle(mark)} />
      ))}
    </div>
  )
}

function cursorStyle(mark: CursorMark): CSSProperties {
  const flip = mark.flip ? " scaleX(-1)" : ""
  return {
    position: "absolute",
    top: mark.top,
    [mark.side]: `${mark.inset}%`,
    width: mark.size,
    height: Math.round(mark.size * 0.88),
    transform: `rotate(${mark.rotate}deg)${flip}`,
    backgroundColor: mark.color,
    WebkitMaskImage: pointerMask,
    maskImage: pointerMask,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
  }
}

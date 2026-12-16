import { VOICE_BARS } from "@/features/chat/waveform"

/** SVG scales the full recording to fit mobile, rather than clipping its last bars. */
export function Waveform({ samples, progress = 0, live = false }: { samples: number[]; progress?: number; live?: boolean }) {
  const values = live ? [...Array.from({ length: Math.max(0, VOICE_BARS - samples.length) }, () => 0), ...samples.slice(-VOICE_BARS)] : samples.length ? samples : Array.from({ length: VOICE_BARS }, () => 0)
  return <svg viewBox={`0 0 ${values.length * 4} 40`} preserveAspectRatio="none" className="voice-waveform" aria-hidden="true">
    {values.map((value, index) => {
      const height = 2 + Math.min(1, Math.max(0, value)) * 36
      return <rect key={index} x={index * 4} y={(40 - height) / 2} width={2} height={height} rx={1} fill="currentColor" opacity={live || index / values.length <= progress ? 1 : .4} />
    })}
  </svg>
}

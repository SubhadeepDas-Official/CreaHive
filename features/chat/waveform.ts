/** Amplitude envelopes from actual PCM samples, never a decorative repeating pattern. */
export const VOICE_BARS = 64

export function rmsAmplitude(samples: Float32Array) {
  if (!samples.length) return 0
  let sum = 0
  for (const value of samples) sum += value * value
  return Math.sqrt(sum / samples.length)
}
export function displayAmplitude(rms: number) {
  return Math.max(0, Math.min(1, Math.sqrt(Math.max(0, rms) * 3)))
}
export function audioEnvelope(channels: Float32Array[], bars = VOICE_BARS) {
  const length = channels[0]?.length ?? 0
  if (!length || bars < 1) return []
  return Array.from({ length: bars }, (_, index) => {
    const start = Math.floor(index * length / bars), end = Math.max(start + 1, Math.floor((index + 1) * length / bars))
    // Bound work on long audio while sampling the real signal across the entire clip.
    const step = Math.max(1, Math.floor((end - start) / 2048))
    let energy = 0, count = 0
    for (const channel of channels) for (let sample = start; sample < Math.min(end, channel.length); sample += step) { energy += channel[sample] ** 2; count++ }
    return displayAmplitude(count ? Math.sqrt(energy / count) : 0)
  })
}
export function audioTime(seconds: number) {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0
  return `${Math.floor(safe / 60)}:${String(Math.floor(safe % 60)).padStart(2, "0")}`
}

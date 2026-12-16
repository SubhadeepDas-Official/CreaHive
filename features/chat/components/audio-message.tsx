"use client"
import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { useAudioWaveform } from "@/features/chat/use-audio-waveform"
import { Waveform } from "@/features/chat/components/waveform"
import { audioTime } from "@/features/chat/waveform"

/** The envelope comes from this file's decoded PCM, never decorative bars. */
export function AudioMessage({ url, name }: { url: string; name: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const { container, asset, error: waveformError } = useAudioWaveform(url)
  const [playing, setPlaying] = useState(false), [position, setPosition] = useState(0), [nativeDuration, setDuration] = useState(0), [error, setError] = useState("")
  const duration = asset?.duration || nativeDuration
  useEffect(() => {
    const player = audio.current
    return () => { player?.pause() }
  }, [])
  async function toggle() {
    const player = audio.current
    if (!player) return
    try {
      if (player.paused) {
        // Do not replace an active source when decoding or background hydration finishes.
        if (player.error || !player.getAttribute("src")) {
          // After a media error, retry through the authenticated endpoint for a fresh response.
          player.src = player.error ? url : asset?.playbackUrl ?? url
        }
        await player.play()
      } else player.pause()
      setError("")
    } catch { setError("Could not play this voice note. Tap Play to retry.") }
  }
  return <div ref={container}>
    <div className="chat-voice">
      <audio ref={audio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onLoadedMetadata={event => { if (Number.isFinite(event.currentTarget.duration)) setDuration(event.currentTarget.duration); if (position > 0) event.currentTarget.currentTime = position }} onDurationChange={event => { if (Number.isFinite(event.currentTarget.duration)) setDuration(event.currentTarget.duration) }} onTimeUpdate={event => setPosition(event.currentTarget.currentTime)} onError={() => setError("Could not load this voice note. Tap Play to retry.")} />
      <button type="button" aria-label={`${playing ? "Pause" : "Play"} voice note`} onClick={() => void toggle()} className="chat-icon chat-send">{playing ? <Pause size={19} /> : <Play size={19} fill="currentColor" />}</button>
      <span className="chat-audio-seek" aria-busy={!asset && !waveformError}><Waveform samples={asset?.samples ?? []} progress={duration ? position / duration : 0} /><input type="range" aria-label={`Seek ${name}`} disabled={!duration} min={0} max={duration || 1} step={0.1} value={Math.min(position, duration || 1)} onChange={event => { const value = Number(event.target.value); if (audio.current && audio.current.readyState > 0) audio.current.currentTime = value; setPosition(value) }} /></span>
      <small className="whitespace-nowrap">{duration || position ? audioTime(playing || position ? position : duration) : "–:–"}</small>
    </div>
    {(error || (!playing && !position && waveformError)) && <p role="status" className="mt-1 text-xs opacity-70">{error || waveformError}</p>}
  </div>
}

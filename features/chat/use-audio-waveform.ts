"use client"
import { useEffect, useRef, useState } from "react"
import { audioEnvelope } from "@/features/chat/waveform"
import { CHAT_FILE_MAX } from "@/features/chat/constants"

type DecodedAudio = { samples: number[]; duration: number; playbackUrl: string }

/** Decode once when visible, then reuse the same downloaded audio for playback. */
export function useAudioWaveform(url: string) {
  const container = useRef<HTMLDivElement>(null)
  const [asset, setAsset] = useState<{ url: string; data?: DecodedAudio; error?: string }>({ url })
  useEffect(() => {
    const controller = new AbortController()
    let objectUrl: string | undefined, started = false, disposed = false
    async function decode() {
      if (started) return
      started = true
      try {
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" })
        if (!response.ok) throw new Error("Audio is unavailable.")
        const blob = await response.blob()
        if (!blob.size || blob.size > CHAT_FILE_MAX) throw new Error("Audio is unavailable.")
        if (disposed) return
        objectUrl = URL.createObjectURL(blob)
        const playbackUrl = objectUrl
        try {
          const context = new OfflineAudioContext(1, 1, 44100)
          const decoded = await context.decodeAudioData(await blob.arrayBuffer())
          if (disposed) return
          const channels = Array.from({ length: decoded.numberOfChannels }, (_, index) => decoded.getChannelData(index))
          setAsset({ url, data: { samples: audioEnvelope(channels), duration: decoded.duration, playbackUrl } })
        } catch {
          // Playback can support formats the waveform decoder cannot read.
          if (!disposed) setAsset({ url, data: { samples: [], duration: 0, playbackUrl } })
        }
      } catch {
        if (!disposed) setAsset({ url, error: "Could not load the voice note. Tap Play to retry." })
      }
    }
    const observer = typeof IntersectionObserver === "undefined" ? undefined : new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { void decode(); observer?.disconnect() } }, { rootMargin: "120px" })
    if (container.current && observer) observer.observe(container.current)
    if (!observer) void decode()
    return () => { disposed = true; controller.abort(); observer?.disconnect(); if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [url])
  return { container, asset: asset.url === url ? asset.data : undefined, error: asset.url === url ? asset.error : undefined }
}

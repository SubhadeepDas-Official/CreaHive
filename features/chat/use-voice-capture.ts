"use client"
import { useEffect, useRef, useState } from "react"
import { emptyVoice, VoiceCapture } from "@/features/chat/voice-capture"

export function useVoiceCapture() {
  const [snapshot, setSnapshot] = useState(emptyVoice)
  const capture = useRef<VoiceCapture | null>(null), mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; capture.current?.cancel(); capture.current = null; setSnapshot(emptyVoice()) }
  }, [])
  function start() {
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioWorkletNode === "undefined" || typeof AudioContext === "undefined") {
      setSnapshot({ ...emptyVoice(), error: "Voice recording needs a supported browser and HTTPS (or localhost)." }); return
    }
    capture.current?.cancel()
    const next = new VoiceCapture(state => { if (mounted.current) setSnapshot(state) })
    capture.current = next; void next.start()
  }
  return { snapshot, start, cancel: () => { capture.current?.cancel(); capture.current = null }, pause: () => capture.current?.pause(), resume: () => capture.current?.resume(), finish: () => capture.current?.finish() ?? Promise.reject(new Error("Recording is unavailable.")) }
}

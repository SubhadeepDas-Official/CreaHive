"use client"
import { Pause, Play, Send, X } from "lucide-react"
import { Waveform } from "@/features/chat/components/waveform"
import { audioTime } from "@/features/chat/waveform"
import { VOICE_MAX_SECONDS } from "@/features/chat/constants"
import type { VoiceSnapshot } from "@/features/chat/voice-capture"

export function VoiceRecorder({ snapshot, sending, onCancel, onPause, onResume, onSend }: { snapshot: VoiceSnapshot; sending: boolean; onCancel: () => void; onPause: () => void; onResume: () => void; onSend: () => void }) {
  const starting = snapshot.phase === "starting", stopping = snapshot.phase === "stopping"
  return <div className="voice-recorder" aria-label="Voice note recorder">
    <button type="button" className="voice-control" aria-label="Cancel voice note" onClick={onCancel} disabled={sending}><X size={21} /></button>
    <div className="voice-recording-body"><div className="voice-recording-label" role="status"><span className={snapshot.phase === "recording" ? "voice-recording-dot" : ""} />{starting ? "Connecting microphone…" : stopping ? "Preparing voice note…" : snapshot.phase === "paused" ? "Paused" : snapshot.phase === "ready" ? "Ready to send" : "Recording"}<span className="ml-auto font-mono">{audioTime(snapshot.elapsed)}</span></div><Waveform samples={snapshot.samples} live /></div>
    <button type="button" className="voice-control" aria-label={snapshot.phase === "paused" ? "Resume voice recording" : "Pause voice recording"} disabled={starting || stopping || snapshot.phase === "ready" || snapshot.elapsed >= VOICE_MAX_SECONDS || sending} onClick={snapshot.phase === "paused" ? onResume : onPause}>{snapshot.phase === "paused" ? <Play size={20} /> : <Pause size={20} />}</button>
    <button type="button" className="voice-control voice-send" aria-label="Send voice note" disabled={starting || stopping || sending} onClick={onSend}><Send size={20} /></button>
  </div>
}

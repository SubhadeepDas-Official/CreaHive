import { CHAT_FILE_MAX, VOICE_MAX_SECONDS } from "@/features/chat/constants"
import { canonicalFileName, validFileBytes } from "@/features/chat/files"
import { displayAmplitude, rmsAmplitude, VOICE_BARS } from "@/features/chat/waveform"

import { createVoiceRecorder, type VoiceRecorder } from "@/features/chat/voice-wav"

const voiceFormats = ["audio/wav", "audio/webm", "audio/ogg", "audio/mp4"] as const
const finishTimeoutMs = 8000

/** The stream contains only microphone audio. Identify its container from the bytes,
 * even when the recorder reports an empty MIME type or a generic video container. */
async function voiceFile(chunks: Blob[]) {
  const recording = new Blob(chunks)
  if (!recording.size) throw new Error("The recording is empty. Record a new voice note.")
  if (recording.size > CHAT_FILE_MAX) throw new Error("The recording is too large. Try a shorter voice note.")
  const header = new Uint8Array(await recording.slice(0, 16).arrayBuffer())
  const mime = voiceFormats.find(format => validFileBytes(header, format))
  if (!mime) throw new Error("This recording format could not be read. Record a new voice note.")
  return new File([recording], canonicalFileName("Voice message", mime), { type: mime })
}

export type VoiceSnapshot = { phase: "idle" | "starting" | "recording" | "paused" | "stopping" | "ready"; elapsed: number; samples: number[]; error?: string }
export const emptyVoice = (): VoiceSnapshot => ({ phase: "idle", elapsed: 0, samples: [] })
export type VoiceDependencies = {
  getStream: () => Promise<MediaStream>
  createRecorder: (context: AudioContext, source: MediaStreamAudioSourceNode) => VoiceRecorder | Promise<VoiceRecorder>
  createContext: () => AudioContext
  now: () => number
  frame: (callback: FrameRequestCallback) => number
  cancelFrame: (id: number) => void
  validateRecording?: (file: File) => Promise<void>
}
const browserDependencies: VoiceDependencies = {
  getStream: () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }),
  createRecorder: createVoiceRecorder,
  createContext: () => new AudioContext(), now: () => performance.now(),
  frame: callback => requestAnimationFrame(callback), cancelFrame: id => cancelAnimationFrame(id),
}

/** Media lifecycle is isolated so cancel/pause/retry can be tested without a microphone. */
export class VoiceCapture {
  private recorder?: VoiceRecorder
  private stream?: MediaStream
  private context?: AudioContext
  private analyser?: AnalyserNode
  private frameId?: number
  private startedAt = 0
  private elapsed = 0
  private sampledAt = -Infinity
  private samples: number[] = []
  private chunks: Blob[] = []
  private cancelled = false
  private snapshot = emptyVoice()
  private completed?: File
  private done?: Promise<File>
  private finishTimer?: ReturnType<typeof setTimeout>
  private resolve?: (file: File) => void
  private reject?: (error: Error) => void
  constructor(private publish: (snapshot: VoiceSnapshot) => void, private deps = browserDependencies) {}
  private update(phase: VoiceSnapshot["phase"], error?: string) {
    this.snapshot = { phase, elapsed: this.elapsed, samples: this.samples.slice(-VOICE_BARS), ...(error ? { error } : {}) }
    this.publish(this.snapshot)
  }
  async start() {
    this.update("starting")
    try {
      this.context = this.deps.createContext()
      this.stream = await this.deps.getStream()
      if (this.cancelled) { this.release(); return }
      this.analyser = this.context.createAnalyser(); this.analyser.fftSize = 1024
      const source = this.context.createMediaStreamSource(this.stream)
      source.connect(this.analyser)
      await this.context.resume()
      if (this.cancelled) { this.release(); return }
      const recorder = await this.deps.createRecorder(this.context, source)
      if (this.cancelled) return
      this.recorder = recorder
      recorder.ondataavailable = event => { if (event.data.size) this.chunks.push(event.data) }
      recorder.onerror = () => this.failFinish(new Error("Recording stopped unexpectedly. Please try again."))
      recorder.onstop = async () => {
        this.release()
        if (this.cancelled) return
        try {
          const file = await voiceFile(this.chunks)
          await this.deps.validateRecording?.(file)
          if (this.cancelled) return
          this.completed = file
          this.update("ready")
          this.resolve?.(file)
        } catch (error) {
          if (!this.cancelled) this.failFinish(error instanceof Error ? error : new Error("Could not prepare the voice note."))
        } finally {
          clearTimeout(this.finishTimer)
          this.chunks = []
        }
      }
      recorder.start()
      this.startedAt = this.deps.now()
      this.update("recording")
      this.tick()
    } catch (error) {
      if (!this.cancelled) {
        this.release()
        const denied = error instanceof DOMException && ["NotAllowedError", "NotFoundError", "NotReadableError"].includes(error.name)
        this.update("idle", denied ? "Microphone access is unavailable. Check your browser permissions and try again." : "Voice recording could not start. Try again in a supported browser.")
      }
    }
  }
  private tick = () => {
    if (this.cancelled || this.snapshot.phase !== "recording" || !this.analyser) return
    const now = this.deps.now()
    this.elapsed = Math.min(VOICE_MAX_SECONDS, this.elapsed + (now - this.startedAt) / 1000)
    this.startedAt = now
    if (now - this.sampledAt >= 50) {
      const pcm = new Float32Array(this.analyser.fftSize)
      this.analyser.getFloatTimeDomainData(pcm)
      this.samples.push(displayAmplitude(rmsAmplitude(pcm))); this.sampledAt = now; this.update("recording")
    }
    if (this.elapsed >= VOICE_MAX_SECONDS) { this.pause(); return }
    this.frameId = this.deps.frame(this.tick)
  }
  pause() {
    if (this.recorder?.state !== "recording") return
    this.elapsed = Math.min(VOICE_MAX_SECONDS, this.elapsed + (this.deps.now() - this.startedAt) / 1000)
    this.recorder.pause(); this.stream?.getAudioTracks().forEach(track => { track.enabled = false })
    if (this.frameId !== undefined) this.deps.cancelFrame(this.frameId)
    this.update("paused")
  }
  async resume() {
    if (this.recorder?.state !== "paused" || this.elapsed >= VOICE_MAX_SECONDS) return
    try { await this.context?.resume() }
    catch { this.update("paused", "Could not resume. Send this recording or cancel and try again."); return }
    if (this.cancelled || this.recorder?.state !== "paused") return
    this.stream?.getAudioTracks().forEach(track => { track.enabled = true })
    this.recorder.resume(); this.startedAt = this.deps.now(); this.update("recording"); this.tick()
  }
  finish(): Promise<File> {
    if (this.completed && !this.cancelled) return Promise.resolve(this.completed)
    if (this.done) return this.done
    if (!this.recorder || this.cancelled) return Promise.reject(new Error("Recording is unavailable."))
    this.done = new Promise<File>((resolve, reject) => { this.resolve = resolve; this.reject = reject })
    if (this.snapshot.phase === "recording") this.elapsed += (this.deps.now() - this.startedAt) / 1000
    this.update("stopping")
    // Some recorders become inactive before delivering their final stop event.
    this.finishTimer = setTimeout(() => this.failFinish(new Error("The recorder did not finish. Record a new voice note.")), finishTimeoutMs)
    try {
      if (this.recorder.state !== "inactive") this.recorder.stop()
    } catch {
      this.failFinish(new Error("Could not finish the recording. Record a new voice note."))
    }
    return this.done
  }
  cancel() {
    this.cancelled = true
    clearTimeout(this.finishTimer)
    try { if (this.recorder && this.recorder.state !== "inactive") this.recorder.stop() } catch { /* Release the microphone even if stop fails. */ }
    this.reject?.(new Error("Recording cancelled.")); this.release(); this.chunks = []; this.update("idle")
  }
  private failFinish(error: Error) {
    this.reject?.(error)
    this.cancel()
    this.update("idle", error.message)
  }
  private release() {
    if (this.frameId !== undefined) this.deps.cancelFrame(this.frameId)
    this.stream?.getTracks().forEach(track => track.stop())
    if (this.context && this.context.state !== "closed") void this.context.close().catch(() => {})
  }
}

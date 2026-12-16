import { CHAT_INLINE_MAX, VOICE_MAX_SECONDS } from "@/features/chat/constants"

const headerSize = 44

export function encodeVoiceWav(chunks: Float32Array[], inputRate: number) {
  const frames = chunks.reduce((total, chunk) => total + chunk.length, 0)
  const widebandRate = Math.min(inputRate, 16000)
  // Keep long notes within the single-request upload limit.
  const outputRate = Math.floor(Math.min(widebandRate, (CHAT_INLINE_MAX - headerSize) / 2 / (frames / inputRate)))
  const sampleCount = Math.floor(frames * outputRate / inputRate)
  if (!sampleCount) return new Blob()

  const bytes = new Uint8Array(headerSize + sampleCount * 2)
  const view = new DataView(bytes.buffer)
  bytes.set([82, 73, 70, 70], 0) // RIFF
  bytes.set([87, 65, 86, 69, 102, 109, 116, 32], 8) // WAVEfmt
  bytes.set([100, 97, 116, 97], 36) // data
  view.setUint32(4, bytes.length - 8, true)
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // Mono
  view.setUint32(24, outputRate, true)
  view.setUint32(28, outputRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  view.setUint32(40, sampleCount * 2, true)

  let chunkIndex = 0, offset = 0, consumed = 0
  for (let sample = 0; sample < sampleCount; sample++) {
    const end = Math.floor((sample + 1) * inputRate / outputRate)
    const count = end - consumed
    let sum = 0
    while (consumed < end) {
      if (offset === chunks[chunkIndex].length) { chunkIndex++; offset = 0 }
      sum += chunks[chunkIndex][offset++]
      consumed++
    }
    const amplitude = Math.max(-1, Math.min(1, sum / count))
    view.setInt16(headerSize + sample * 2, amplitude * (amplitude < 0 ? 32768 : 32767), true)
  }
  return new Blob([bytes], { type: "audio/wav" })
}

export type VoiceRecorder = {
  state: RecordingState
  start(): void
  stop(): void
  pause(): void
  resume(): void
  ondataavailable?: (event: { data: Blob }) => void
  onstop?: () => void
  onerror?: () => void
}

export async function createVoiceRecorder(context: AudioContext, source: MediaStreamAudioSourceNode): Promise<VoiceRecorder> {
  await context.audioWorklet.addModule("/chat-voice-recorder.js")
  if (context.state === "closed") throw new Error("Recording cancelled.")
  const node = new AudioWorkletNode(context, "chat-voice-recorder", {
    channelCount: 1,
    channelCountMode: "explicit",
    processorOptions: { maxSeconds: VOICE_MAX_SECONDS },
  })
  const recorder: VoiceRecorder = {
    state: "inactive",
    start() { recorder.state = "recording"; node.port.postMessage("recording") },
    pause() { recorder.state = "paused"; node.port.postMessage("paused") },
    resume() { recorder.start() },
    stop() { recorder.state = "inactive"; node.port.postMessage("stopping") },
  }
  node.onprocessorerror = () => recorder.onerror?.()
  node.port.onmessage = ({ data }: MessageEvent<Float32Array[]>) => {
    node.disconnect()
    node.port.close()
    try { recorder.ondataavailable?.({ data: encodeVoiceWav(data, context.sampleRate) }) }
    catch { recorder.onerror?.(); return }
    recorder.onstop?.()
  }
  source.connect(node)
  node.connect(context.destination)
  return recorder
}

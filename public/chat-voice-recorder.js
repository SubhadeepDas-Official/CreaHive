/* global AudioWorkletProcessor, registerProcessor, sampleRate */
class ChatVoiceRecorder extends AudioWorkletProcessor {
  constructor(options) {
    super()
    this.chunks = []
    this.buffer = new Float32Array(4096)
    this.offset = 0
    this.frames = 0
    this.limit = sampleRate * options.processorOptions.maxSeconds
    this.state = "inactive"
    this.port.onmessage = ({ data }) => {
      this.state = data
      if (data === "stopping") {
        if (this.offset) this.chunks.push(this.buffer.subarray(0, this.offset))
        this.port.postMessage(this.chunks, this.chunks.map(chunk => chunk.buffer))
        this.chunks = []
      }
    }
  }

  process(inputs) {
    // The output stays silent. The microphone is never played through the speakers.
    const input = inputs[0]?.[0]
    if (this.state !== "recording" || !input) return this.state !== "stopping"
    const count = Math.min(input.length, this.limit - this.frames)
    for (let index = 0; index < count; index++) {
      this.buffer[this.offset++] = input[index]
      if (this.offset === this.buffer.length) {
        this.chunks.push(this.buffer)
        this.buffer = new Float32Array(4096)
        this.offset = 0
      }
    }
    this.frames += count
    return true
  }
}

registerProcessor("chat-voice-recorder", ChatVoiceRecorder)

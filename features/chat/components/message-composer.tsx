"use client"
import { useId, useRef, useState } from "react"
import { ImageIcon, Link, Mic, Paperclip, Plus, Send, Smile, X } from "lucide-react"
import { Dialog } from "@/components/shared/dialog"
import { CHAT_ATTACHMENTS_MAX, CHAT_EMOJI, CHAT_FILE_MAX, CHAT_MIME } from "@/features/chat/constants"
import { safeMessageLink } from "@/features/chat/schemas"
import { attachmentSize } from "@/features/chat/files"
import { MESSAGE_MAX } from "@/config/dashboard-navigation"
import { useVoiceCapture } from "@/features/chat/use-voice-capture"
import { VoiceRecorder } from "@/features/chat/components/voice-recorder"
import type { MessageDraft } from "@/features/chat/types"

export function MessageComposer({ onSend }: { onSend: (draft: MessageDraft) => Promise<string | null> }) {
  const [body, setBody] = useState(""), [files, setFiles] = useState<File[]>([]), [error, setError] = useState("")
  const [picker, setPicker] = useState<"emoji" | "link" | "more" | null>(null), [url, setUrl] = useState(""), [sending, setSending] = useState(false)
  const voice = useVoiceCapture()
  const recording = voice.snapshot.phase !== "idle"
  const text = useRef<HTMLTextAreaElement>(null), fileInput = useRef<HTMLInputElement>(null), imageInput = useRef<HTMLInputElement>(null)
  const id = useId()
  function addFiles(chosen: File[]) {
    if (files.length + chosen.length > CHAT_ATTACHMENTS_MAX) { setError(`Attach up to ${CHAT_ATTACHMENTS_MAX} files at once.`); return }
    if (chosen.some(file => !CHAT_MIME.some(mime => mime === file.type.split(";")[0]) || file.size > CHAT_FILE_MAX || !file.size)) { setError("Choose PDF, plain text, JPG, PNG, WebP or audio files, up to 10 MB each."); return }
    setFiles(previous => [...previous, ...chosen]); setError("")
  }
  function insert(value: string) {
    const start = text.current?.selectionStart ?? body.length, end = text.current?.selectionEnd ?? start
    setBody(body.slice(0, start) + value + body.slice(end)); setPicker(null)
    requestAnimationFrame(() => { text.current?.focus(); text.current?.setSelectionRange(start + value.length, start + value.length) })
  }
  async function send() {
    if (sending || recording) return
    if (!body.trim() && !files.length) { setError(""); return }
    if (body.length > MESSAGE_MAX) { setError(`Use ${MESSAGE_MAX} characters or fewer.`); return }
    setSending(true); setError("")
    try {
      const problem = await onSend({ body: body.trim(), files })
      if (problem) setError(problem)
      else { setBody(""); setFiles([]); text.current?.focus() }
    } catch { setError("Message could not be sent. Please try again.") }
    finally { setSending(false) }
  }
  async function sendVoice() {
    if (sending || body.length > MESSAGE_MAX) return
    setSending(true); setError("")
    try {
      const file = await voice.finish()
      const problem = await onSend({ body: body.trim(), files: [...files, file] })
      if (problem) setError(problem)
      else { voice.cancel(); setBody(""); setFiles([]) }
    } catch (problem) { setError(problem instanceof Error ? problem.message : "Voice note could not be sent.") }
    finally { setSending(false) }
  }
  function record() {
    if (files.length >= CHAT_ATTACHMENTS_MAX) { setError("Remove an attachment before recording."); return }
    setError(""); voice.start()
  }
  return <>
    <form className="chat-composer" onSubmit={event => { event.preventDefault(); void send() }}>
      <label className="sr-only" htmlFor={id}>Message</label>
      <textarea ref={text} id={id} rows={2} value={body} disabled={sending} onChange={event => { setBody(event.target.value); setError("") }} placeholder="Write a message…" maxLength={MESSAGE_MAX} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send() } }} />
      {files.length > 0 && <ul className="chat-draft-files">{files.map((file, index) => <li key={`${file.name}-${index}`}><Paperclip size={14} /><span className="min-w-0 flex-1 truncate">{file.name} · {attachmentSize(file.size)}</span><button type="button" aria-label={`Remove attachment ${file.name}`} disabled={sending} onClick={() => setFiles(previous => previous.filter((_, i) => i !== index))}><X size={16} /></button></li>)}</ul>}
      {(error || voice.snapshot.error) && <p role="alert" id={`${id}-error`} className="mb-2 text-sm text-current opacity-70">{error || voice.snapshot.error}</p>}
      {recording ? <VoiceRecorder snapshot={voice.snapshot} sending={sending} onCancel={voice.cancel} onPause={voice.pause} onResume={() => void voice.resume()} onSend={() => void sendVoice()} /> :
      <div className="chat-compose-tools"><div className="flex items-center gap-1">
        <button type="button" className="chat-icon" aria-label="More message options" disabled={sending || recording} onClick={() => setPicker("more")}><Plus size={18} /></button>
        <button type="button" className="chat-icon" aria-label="Emoji" disabled={sending || recording} onClick={() => setPicker("emoji")}><Smile size={18} /></button>
        <button type="button" className="chat-icon" aria-label="Attach file" disabled={sending || recording} onClick={() => fileInput.current?.click()}><Paperclip size={18} /></button>
        <button type="button" className="chat-icon" aria-label="Attach image" disabled={sending || recording} onClick={() => imageInput.current?.click()}><ImageIcon size={18} /></button>
        <button type="button" className="chat-icon" aria-label="Attach link" disabled={sending || recording} onClick={() => { setUrl(""); setPicker("link") }}><Link size={18} /></button>
        <button type="button" className="chat-icon" aria-label="Record voice message" disabled={sending} onClick={() => void record()}><Mic size={18} /></button>
      </div><button type="submit" className="chat-icon chat-send" aria-label="Send message" disabled={sending || recording || (!body.trim() && !files.length)}><Send size={20} /></button></div>}
      <input type="file" multiple hidden ref={fileInput} accept={CHAT_MIME.join(",")} onChange={event => { addFiles(Array.from(event.target.files ?? [])); event.target.value = "" }} />
      <input type="file" multiple hidden ref={imageInput} accept="image/jpeg,image/png,image/webp" onChange={event => { addFiles(Array.from(event.target.files ?? [])); event.target.value = "" }} />
    </form>
    <Dialog open={picker !== null} title={picker === "emoji" ? "Choose emoji" : picker === "link" ? "Add a link" : "Message options"} onClose={() => setPicker(null)}>
      {picker === "emoji" && <div className="grid grid-cols-6 gap-2">{CHAT_EMOJI.map(emoji => <button type="button" key={emoji} className="rounded-xl p-3 text-2xl hover:bg-white/10" aria-label={`Insert ${emoji}`} onClick={() => insert(emoji)}>{emoji}</button>)}</div>}
      {picker === "link" && <form className="grid gap-3" onSubmit={event => { event.preventDefault(); const safe = safeMessageLink(url); if (!safe) { setError("Use a complete https:// link without a username or password."); return } insert(`${body && !body.endsWith(" ") ? " " : ""}${safe} `); setError("") }}><label htmlFor={`${id}-url`}>Link address</label><input id={`${id}-url`} type="url" required placeholder="https://example.com" value={url} onChange={event => setUrl(event.target.value)} className="rounded-xl border border-current/20 bg-transparent p-3" />{error && <p role="alert" className="text-sm text-current opacity-70">{error}</p>}<button type="submit" className="rounded-full bg-hive-lime p-3 font-semibold text-zinc-950">Insert link</button></form>}
      {picker === "more" && <div className="grid gap-3"><button type="button" className="rounded-xl bg-white/10 p-3 text-left" onClick={() => { setPicker(null); fileInput.current?.click() }}>Attach documents or audio</button><button type="button" className="rounded-xl bg-white/10 p-3 text-left" onClick={() => { setPicker(null); imageInput.current?.click() }}>Attach pictures</button><p className="text-sm opacity-60">Enter sends · Shift + Enter adds a new line · Up to 3 files, 10 MB each</p></div>}
    </Dialog>
  </>
}

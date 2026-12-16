"use client"
import { useState } from "react"
import Image from "next/image"
import { routes } from "@/config/routes"
import { Download } from "lucide-react"
import { AudioMessage } from "@/features/chat/components/audio-message"
import { Dialog } from "@/components/shared/dialog"
import { safeMessageLink } from "@/features/chat/schemas"
import { attachmentSize } from "@/features/chat/files"
import type { MessageFile } from "@/features/chat/types"

export function MessageText({ body }: { body: string }) {
  return <>{body.split(/(https:\/\/[^\s<>]+)/g).map((part, i) => {
    const url = part.startsWith("https://") && safeMessageLink(part)
    return url ? <a key={i} href={url} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2">{part}</a> : part
  })}</>
}
export function MessageFiles({ files, onDownload }: { files: MessageFile[]; onDownload?: (id: string) => Promise<string | null> }) {
  const [preview, setPreview] = useState<MessageFile | null>(null), [error, setError] = useState("")
  async function download(file: MessageFile) {
    const url = await onDownload?.(file.id)
    if (!url) { setError("Couldn’t open this attachment. Please try again."); return }
    const link = document.createElement("a")
    link.href = url; link.download = file.name; link.rel = "noopener noreferrer"; link.click(); setError("")
  }
  return <>
    {files.map(file => <div key={file.clientKey ?? file.id} className={`chat-live-file ${file.kind === "audio" ? "chat-audio-file" : ""}`}>
      {file.kind === "image" && file.url && <button type="button" aria-label={`View image ${file.name}`} onClick={() => setPreview(file)}><Image src={file.url} alt={file.name} width={520} height={360} unoptimized className="max-h-64 w-auto rounded-xl object-contain" /></button>}
      {file.kind === "audio" && <AudioMessage url={file.url?.startsWith("blob:") ? file.url : routes.chatAudio(file.id)} name={file.name} />}
      {file.kind !== "audio" && <button type="button" className="chat-file" aria-label={`Download ${file.name}`} onClick={() => void download(file)}><Download size={18} /><span><strong>{file.name}</strong><small>{attachmentSize(file.bytes)}{!file.url && " · preparing"}</small></span></button>}
    </div>)}
    {error && <p role="alert" className="text-xs opacity-70">{error}</p>}
    <Dialog open={!!preview} title={preview?.name ?? "Image"} size="wide" onClose={() => setPreview(null)}>{preview?.url && <Image src={preview.url} alt={preview.name} width={1200} height={900} unoptimized className="max-h-[70dvh] w-full object-contain" />}</Dialog>
  </>
}

"use client"

import { useState } from "react"
import { InboxChatThread } from "@/components/shared/inbox-chat-thread"
import type { ChatThreadProps } from "@/types/messaging"
import { glassField, limeButton } from "@/components/shared/glass"

/** Text chat for one campaign. Sending is handled by the parent. */

const policy = "Keep communication on Creahive. Sharing phone numbers or emails is not allowed."

export function ChatThread(props: ChatThreadProps) {
  return props.variant === "inbox" ? <InboxChatThread {...props} /> : <StandardChatThread {...props} />
}

function StandardChatThread({
  messages,
  canReply,
  onSend,
  viewer = "creator",
}: {
  messages: { id: string; from: "creator" | "brand"; body: string; when: string }[]
  canReply: boolean
  onSend: (body: string) => string | null
  viewer?: "creator" | "brand"
}) {
  const [body, setBody] = useState("")
  const [error, setError] = useState("")

  return (
    <div className="grid gap-3">
      <p className="rounded-2xl bg-hive-lime/15 px-3 py-2 text-xs text-hive-lime">{policy}</p>
      <ol className="grid max-h-80 gap-2 overflow-y-auto">
        {messages.map((message) => (
          <li
            key={message.id}
            className={
              message.from === viewer
                ? "ml-8 rounded-2xl bg-hive-lime px-3 py-2 text-sm text-zinc-950"
                : "mr-8 rounded-2xl bg-white/10 px-3 py-2 text-sm text-white"
            }
          >
            <p>{message.body}</p>
            <p className="mt-1 text-[11px] opacity-70">{message.when}</p>
          </li>
        ))}
      </ol>
      {canReply ? (
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            const problem = onSend(body)
            setError(problem ?? "")
            if (!problem) setBody("")
          }}
        >
          <label className="sr-only" htmlFor="chat-body">
            Message
          </label>
          <textarea
            id="chat-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={3}
            placeholder="Write a message"
            className={`${glassField} h-auto rounded-3xl py-3`}
          />
          {error ? <p className="text-sm text-rose-200">{error}</p> : null}
          <button type="submit" className={limeButton}>
            Send
          </button>
        </form>
      ) : (
        <p className="text-sm text-white/60">This conversation is closed.</p>
      )}
    </div>
  )
}

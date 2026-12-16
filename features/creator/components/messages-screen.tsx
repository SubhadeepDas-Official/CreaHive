"use client"
import { messageSchema } from "@/lib/ui-schemas"

import { useState } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { ChatThread } from "@/components/shared/chat-thread"

import type { Conversation } from "@/features/creator/types"

/** One conversation per campaign. */

export function MessagesScreen({ conversations }: { conversations: Conversation[] }) {
  const [selected, setSelected] = useState("")
  const current = conversations.find((item) => item.id === selected) ?? null

  if (conversations.length === 0) {
    return (
      <div className="grid gap-4">
        <PageHeader title="Messages" subtitle="One thread for each campaign." />
        <EmptyState title="No messages yet" body="A thread opens when a brand invites you or accepts your application." />
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <PageHeader title="Messages" subtitle="One thread for each campaign." />
      <div className="grid gap-3 lg:grid-cols-[260px_1fr]">
        <ul className={`grid gap-2 p-2 ${current ? "max-lg:hidden" : ""} ${glassPanel}`}>
          {conversations.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSelected(item.id)}
                className={`w-full rounded-2xl px-3 py-2 text-left ${item.id === selected ? "bg-hive-lime text-zinc-950" : "hover:bg-white/10"}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{item.brandName}</span>
                  {item.unread > 0 ? <span className="rounded-full bg-zinc-950 px-1.5 text-[10px] font-semibold text-hive-lime">{item.unread}</span> : null}
                </span>
                <span className="block truncate text-xs opacity-70">{item.title}</span>
              </button>
            </li>
          ))}
        </ul>
        {current ? (
          <section className={`grid gap-3 p-4 ${glassPanel}`}>
            <button type="button" className="text-left text-sm text-hive-lime lg:hidden" onClick={() => setSelected("")}>
              Back to messages
            </button>
            <h2 className="text-lg font-semibold">{current.title}</h2>
            <ChatThread messages={current.messages} canReply={current.canReply} onSend={(body) => { const parsed = messageSchema.safeParse({ body }); return parsed.success ? "Send this from your account inbox." : parsed.error.issues[0]?.message ?? "Write a message." }} />
          </section>
        ) : (
          <p className={`hidden place-items-center p-6 text-sm text-white/70 lg:grid ${glassPanel}`}>Choose a conversation.</p>
        )}
      </div>
    </div>
  )
}

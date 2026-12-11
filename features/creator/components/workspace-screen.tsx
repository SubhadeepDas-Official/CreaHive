"use client"

import { glassPanel } from "@/components/shared/glass"
import { ChatThread } from "@/components/shared/chat-thread"
import { FileUploadBox } from "@/components/shared/file-upload-box"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { StatusTimeline } from "@/components/shared/status-timeline"
import { UPLOAD_ACCEPT } from "@/features/creator/constants"
import { messageSchema, uploadSchema } from "@/features/creator/schemas"
import { useDemoForm } from "@/features/creator/components/use-demo-form"
import type { Workspace } from "@/features/creator/types"

/** One campaign after the creator has joined it. The panels change with the status. */

export function WorkspaceScreen({ workspace }: { workspace: Workspace }) {
  const submitDemo = useDemoForm()
  return (
    <div className="grid gap-4 lg:grid-cols-[1.3fr_0.9fr]">
      <div className="grid content-start gap-4">
        <PageHeader title={workspace.title} subtitle={workspace.brandName} action={<StatusBadge label={workspace.statusLabel} tone={workspace.tone} />} />
        <StatusTimeline steps={workspace.steps} />
        <section className={`grid gap-2 p-4 text-sm leading-6 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Brief</h2>
          <p>{workspace.brief}</p>
          <p className="text-white/75">{workspace.deliverables}</p>
          {workspace.dos ? <p className="text-white/75">{workspace.dos}</p> : null}
          <p className="text-white/70">Usage rights · {workspace.usageLabel}</p>
          <ul className="grid gap-1 text-white/75">
            {workspace.requirements.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
        {workspace.showUpload ? (
          <FileUploadBox
            label={workspace.uploadLabel}
            hint="mp4, mov, or webm. Up to 100 MB. Nothing is uploaded in this demo."
            accept={UPLOAD_ACCEPT}
            onFile={(file) => submitDemo(uploadSchema, { type: file.type, size: file.size })}
          />
        ) : null}
        {workspace.revisionNote ? (
          <section className={`grid gap-3 p-4 ${glassPanel}`}>
            <h2 className="text-lg font-semibold">Revision feedback</h2>
            <p className="text-sm leading-6">{workspace.revisionNote}</p>
            <FileUploadBox
              label="Upload a new version"
              hint="Replace the cut the brand sent back."
              accept={UPLOAD_ACCEPT}
              onFile={(file) => submitDemo(uploadSchema, { type: file.type, size: file.size })}
            />
          </section>
        ) : null}
        <section className={`grid gap-1 p-4 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">{workspace.paymentTitle}</h2>
          <p className="text-sm text-white/80">{workspace.paymentBody}</p>
          {workspace.releaseLabel ? <p className="text-sm text-hive-lime">{workspace.releaseLabel}</p> : null}
        </section>
      </div>
      <section className={`grid content-start gap-3 p-4 ${glassPanel}`}>
        <h2 className="text-lg font-semibold">Chat</h2>
        <ChatThread messages={workspace.messages} canReply={workspace.canReply} onSend={(body) => submitDemo(messageSchema, { body })} />
      </section>
    </div>
  )
}

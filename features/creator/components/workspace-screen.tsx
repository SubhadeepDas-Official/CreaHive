"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { glassField, glassPanel, limeButton } from "@/components/shared/glass"
import { FileUploadBox } from "@/components/shared/file-upload-box"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { StatusTimeline } from "@/components/shared/status-timeline"
import { routes } from "@/config/routes"
import { beginDeliveryUpload, submitDelivery } from "@/features/campaigns/actions"
import { NonPaymentReport } from "@/features/creator/components/non-payment-report"
import { PaymentConfirm } from "@/features/creator/components/payment-confirm"
import { UPLOAD_ACCEPT } from "@/features/creator/constants"
import { safeVideoFileName } from "@/features/campaigns/video-bytes"
import { uploadSchema } from "@/features/creator/schemas"
import { createBrowserSupabase } from "@/lib/supabase/browser"
import type { Workspace } from "@/features/creator/types"

/** One campaign after the creator has joined it. Video submit and messages use the account. */

export function WorkspaceScreen({ workspace }: { workspace: Workspace }) {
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
            {workspace.requirements.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </section>
        {workspace.showUpload ? <DeliveryBox campaignId={workspace.id} label={workspace.uploadLabel} /> : null}
        {workspace.revisionNote ? (
          <section className={`grid gap-3 p-4 ${glassPanel}`}>
            <h2 className="text-lg font-semibold">Revision feedback</h2>
            <p className="text-sm leading-6">{workspace.revisionNote}</p>
            <DeliveryBox campaignId={workspace.id} label="Upload a new version" />
          </section>
        ) : null}
        <section className={`grid gap-1 p-4 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">{workspace.paymentTitle}</h2>
          <p className="text-sm text-white/80">{workspace.paymentBody}</p>
          {workspace.releaseLabel ? <p className="text-sm text-hive-lime">{workspace.releaseLabel}</p> : null}
          {workspace.canConfirmPayment ? <PaymentConfirm campaignId={workspace.id} /> : null}
          {workspace.canReportNonPayment ? <NonPaymentReport campaignId={workspace.id} /> : null}
        </section>
      </div>
      <section className={`grid content-start gap-3 p-4 ${glassPanel}`}>
        <h2 className="text-lg font-semibold">Messages</h2>
        <p className="text-sm text-white/75">Keep this conversation in Messages. Phone numbers and emails are blocked there.</p>
        <Link href={routes.creatorMessages} className={`${limeButton} justify-self-start`}>Open messages</Link>
      </section>
    </div>
  )
}

function DeliveryBox({ campaignId, label }: { campaignId: string; label: string }) {
  const [note, setNote] = useState("")
  const router = useRouter()
  async function upload(file: File) {
    const parsed = uploadSchema.safeParse({ type: file.type, size: file.size })
    if (!parsed.success) return parsed.error.issues[0]?.message ?? "Use an mp4, mov, or webm video."
    const text = note.trim()
    if (!text) return "Add a short note about the video first."
    const started = await beginDeliveryUpload(campaignId, file.type, file.size)
    if (!started.ok || !started.path || !started.token) return started.message
    const db = createBrowserSupabase()
    if (!db) return "Video upload is not available in this browser."
    const safeFile = new File([file], safeVideoFileName(file.name, file.type), { type: file.type })
    const stored = await db.storage.from("deliverables").uploadToSignedUrl(started.path, started.token, safeFile, { contentType: file.type })
    if (stored.error) return "The video did not upload. Try again."
    const saved = await submitDelivery(campaignId, text, started.path)
    if (!saved.ok) return saved.message
    router.refresh()
    return null
  }
  return (
    <div className="grid gap-3">
      <label className="grid gap-2 text-sm">
        Note for the brand
        <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={2000} rows={3} className={`${glassField} h-auto rounded-3xl py-3`} />
      </label>
      <FileUploadBox label={label} hint="mp4, mov, or webm. Up to 100 MB." accept={UPLOAD_ACCEPT} onFile={upload} />
    </div>
  )
}

import type { Metadata } from "next"
import { Suspense } from "react"
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"
import { PreviewFrame } from "@/components/shared/preview-frame"
import { readListPreview } from "@/lib/list-preview"
import { campaignSession } from "@/features/campaigns/session"
import { ProfileScreen } from "@/features/creator/components/profile-screen"
import { savePortfolioLinks } from "@/features/creator/profile-actions"
import { getCreatorProfile } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Profile" }

export default function CreatorProfilePage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  return <Suspense fallback={<CreatorPageSkeleton screen="profile" />}><ProfileContent searchParams={searchParams} /></Suspense>
}

async function ProfileContent({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const preview = await readListPreview(searchParams)
  const [profile, account] = await Promise.all([getCreatorProfile(), preview ? Promise.resolve(undefined) : ownerAccount()])
  return (
    <PreviewFrame preview={preview} emptyTitle="No profile yet" emptyBody="Complete onboarding to see your profile.">
      <ProfileScreen profile={profile} saveLinks={preview ? undefined : savePortfolioLinks} account={account} />
    </PreviewFrame>
  )
}

async function ownerAccount() {
  const session = await campaignSession()
  if (!session) return undefined
  const { data } = await session.db.auth.getUser()
  return {
    email: data.user?.email ?? "",
    emailVerified: Boolean(data.user?.email_confirmed_at),
  }
}

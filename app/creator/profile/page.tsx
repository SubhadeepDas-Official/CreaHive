import type { Metadata } from "next"
import { ProfileScreen } from "@/features/creator/components/profile-screen"
import { getCreatorProfile } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Profile" }

export default async function CreatorProfilePage() {
  const profile = await getCreatorProfile()
  return <ProfileScreen profile={profile} />
}

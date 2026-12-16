import { Suspense } from "react"
import { getBrandAccountProfile } from "@/features/brand/account-queries"
import { resendBrandPasswordCode, updateBrandAccountProfile, updateBrandPassword } from "@/features/brand/account-actions"
import { BrandProfileScreen } from "@/features/brand/components/profile-screen"
import { BrandPageSkeleton } from "@/features/brand/components/page-skeleton"

export const metadata = { title: "Profile · Brand" }

export default function Page() {
  return <Suspense fallback={<BrandPageSkeleton screen="profile" />}><AccountProfile /></Suspense>
}

async function AccountProfile() {
  const account = await getBrandAccountProfile()
  return <BrandProfileScreen account={account} saveProfile={updateBrandAccountProfile} changePassword={updateBrandPassword} resendPasswordCode={resendBrandPasswordCode} />
}

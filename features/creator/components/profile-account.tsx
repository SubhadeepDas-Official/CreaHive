"use client"

/** Account controls on the creator profile. Same jobs as the brand profile aside, plus account deletion. */

import Link from "next/link"
import { Settings2, Wallet } from "lucide-react"
import { DeleteForm } from "@/components/shared/account-settings-forms"
import { ghostButton, glassPanel } from "@/components/shared/glass"
import { ProfileSecurity } from "@/components/shared/profile-security"
import { routes } from "@/config/routes"
import { deleteOwnAccount, resendAccountPasswordCode } from "@/features/account/settings-actions"
import { changeCreatorPassword } from "@/features/creator/profile-actions"

export function CreatorProfileAccount({
  email,
  emailVerified,
}: {
  email: string
  emailVerified: boolean
}) {
  return (
    <aside className="grid gap-4">
      <ProfileSecurity
        email={email}
        emailVerified={emailVerified}
        changePassword={changeCreatorPassword}
        resendCode={resendAccountPasswordCode}
      />
      <section className={`grid gap-3 p-5 ${glassPanel}`}>
        <h2 className="text-lg font-semibold">Manage your account</h2>
        <Link className={`${ghostButton} justify-start gap-2`} href={routes.creatorSettings}>
          <Settings2 size={17} aria-hidden /> Settings
        </Link>
        <Link className={`${ghostButton} justify-start gap-2`} href={routes.creatorEarnings}>
          <Wallet size={17} aria-hidden /> Earnings and payouts
        </Link>
      </section>
      <DeleteForm save={deleteOwnAccount} />
    </aside>
  )
}

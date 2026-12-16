"use client"

import { Dialog } from "@/components/shared/dialog"
import { RippleButton } from "@/components/shared/ripple-button"
import { authCopy } from "@/features/auth/constants"

/** Glass popup used by the auth card. */

function AuthNoticeDialog({
  open,
  title,
  body,
  actionLabel,
  onAction,
}: {
  open: boolean
  title: string
  body: string
  actionLabel: string
  onAction: () => void
}) {
  if (!open) return null
  return (
    <Dialog open={open} title={title} onClose={onAction} variant="notice">
        {body ? <p className="mt-2 text-sm text-white/80">{body}</p> : null}
        <RippleButton
          type="button"
          className="mt-6 h-12 w-full rounded-full bg-hive-lime text-[15px] font-semibold text-zinc-950"
          onClick={onAction}
        >
          {actionLabel}
        </RippleButton>
    </Dialog>
  )
}

/** Shown when signup finds an email that already has an account, including Google. */

export function AccountExistsDialog({ open, onLogin }: { open: boolean; onLogin: () => void }) {
  return (
    <AuthNoticeDialog
      open={open}
      title={authCopy.accountExistsTitle}
      body={authCopy.accountExists}
      actionLabel="Log in"
      onAction={onLogin}
    />
  )
}

/** Shown when the email or password on the login form does not match. */

export function InvalidCredentialsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AuthNoticeDialog
      open={open}
      title={authCopy.invalidCredentialsTitle}
      body=""
      actionLabel="OK"
      onAction={onClose}
    />
  )
}

/** Shown when Sign in with Google finds no account for that Google user. */

export function NoAccountDialog({ open, onSignup }: { open: boolean; onSignup: () => void }) {
  return (
    <AuthNoticeDialog
      open={open}
      title={authCopy.noAccountTitle}
      body=""
      actionLabel="Sign up"
      onAction={onSignup}
    />
  )
}

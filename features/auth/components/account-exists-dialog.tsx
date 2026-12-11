"use client"

import { RippleButton } from "@/features/auth/components/ripple-button"
import { authCopy } from "@/features/auth/constants"

/** Glass popup used by the auth card. */

function AuthNoticeDialog({
  open,
  titleId,
  title,
  body,
  actionLabel,
  onAction,
}: {
  open: boolean
  titleId: string
  title: string
  body: string
  actionLabel: string
  onAction: () => void
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 px-4" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-sm rounded-[28px] border border-white/35 bg-white/15 px-6 py-7 text-center text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl"
      >
        <h2 id={titleId} className="text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        {body ? <p className="mt-2 text-sm text-white/80">{body}</p> : null}
        <RippleButton
          type="button"
          className="mt-6 h-12 w-full rounded-full bg-hive-lime text-[15px] font-semibold text-zinc-950"
          onClick={onAction}
        >
          {actionLabel}
        </RippleButton>
      </div>
    </div>
  )
}

/** Shown when signup finds an email that already has an account, including Google. */

export function AccountExistsDialog({ open, onLogin }: { open: boolean; onLogin: () => void }) {
  return (
    <AuthNoticeDialog
      open={open}
      titleId="account-exists-title"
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
      titleId="invalid-credentials-title"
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
      titleId="no-account-title"
      title={authCopy.noAccountTitle}
      body=""
      actionLabel="Sign up"
      onAction={onSignup}
    />
  )
}

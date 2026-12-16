"use client"

import { useEffect, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BrandMark } from "@/features/landing-page/components/brand-mark"
import {
  forgotAction,
  googleAction,
  loginAction,
  resendAction,
  resetAction,
  signupAction,
  verifyAction,
} from "@/features/auth/actions"
import { AccountExistsDialog, InvalidCredentialsDialog, NoAccountDialog } from "@/features/auth/components/account-exists-dialog"
import { authHover, authOutline, authPrimary } from "@/features/auth/components/auth-button-classes"
import { AuthCodeForm } from "@/features/auth/components/auth-code-form"
import { EyeIcon, GoogleMark, RolePicker } from "@/features/auth/components/auth-marks"
import { RippleButton } from "@/components/shared/ripple-button"
import { authCopy } from "@/features/auth/constants"
import type { OtpPurpose } from "@/features/auth/schemas"
import type { AuthResult } from "@/features/auth/types"
import { routes } from "@/config/routes"

/** The glass card: login, signup, Google, reset, and the email code. */

type Mode = "login" | "signup" | "forgot" | "verify" | "reset"
type Role = "brand" | "creator"

const field =
  "h-12 w-full rounded-full border border-white/45 bg-transparent px-4 text-[15px] text-white outline-none placeholder:text-white/55 focus:border-white"

export function AuthPanel({
  initialMode,
  accountExists = false,
  invalidCredentials = false,
  noAccount = false,
}: {
  initialMode: Mode
  accountExists?: boolean
  invalidCredentials?: boolean
  noAccount?: boolean
}) {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>(initialMode)
  const [role, setRole] = useState<Role | null>(null)
  const [roleWarnKey, setRoleWarnKey] = useState(0)
  const [email, setEmail] = useState("")
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()
  const [showPassword, setShowPassword] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [codePurpose, setCodePurpose] = useState<OtpPurpose>("signup")
  const [accountExistsOpen, setAccountExistsOpen] = useState(accountExists)
  const [invalidOpen, setInvalidOpen] = useState(invalidCredentials)
  const [noAccountOpen, setNoAccountOpen] = useState(noAccount)

  useEffect(() => {
    setHydrated(true)
    window.history.replaceState({ authMode: initialMode }, "")
    function onPop(event: PopStateEvent) {
      const next = event.state?.authMode
      if (next === "login" || next === "signup" || next === "forgot" || next === "verify" || next === "reset") {
        setMode(next)
      }
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [initialMode])

  function openForgot() {
    window.history.pushState({ authMode: "forgot" }, "")
    setMode("forgot")
  }

  function run(action: (formData: FormData) => Promise<AuthResult>, formData: FormData) {
    setError("")
    startTransition(async () => {
      const result = await action(formData)
      if (!result.ok) {
        if (result.popup === "account-exists") {
          setInvalidOpen(false)
          setAccountExistsOpen(true)
          return
        }
        if (result.popup === "invalid-credentials") {
          setAccountExistsOpen(false)
          setInvalidOpen(true)
          return
        }
        if (result.message === authCopy.roleRequired) {
          setRoleWarnKey((current) => current + 1)
          return
        }
        setError(result.message)
        return
      }
      if (result.next === "google" && result.url) {
        window.location.href = result.url
        return
      }
      if (result.next === "home" || result.next === "onboarding") {
        router.push(result.next === "onboarding" ? routes.onboarding : routes.signedIn)
        router.refresh()
        return
      }
      if (result.next === "login") {
        setEmail("")
        setError("")
        setNotice(authCopy.passwordSaved)
        setMode("login")
        router.replace(routes.getStarted)
        router.refresh()
        return
      }
      if (result.next === "verify") {
        setNotice("")
        setMode("verify")
        return
      }
      if (result.next === "reset") {
        setEmail("")
        setNotice("")
        setMode("reset")
      }
    })
  }

  function submit(event: React.FormEvent<HTMLFormElement>, action: (formData: FormData) => Promise<AuthResult>) {
    event.preventDefault()
    if (mode === "signup" && (action === signupAction || action === googleAction) && role !== "brand" && role !== "creator") {
      setRoleWarnKey((current) => current + 1)
      return
    }
    const formData = new FormData(event.currentTarget)
    const nextEmail = formData.get("email")
    if (typeof nextEmail === "string" && nextEmail) setEmail(nextEmail)
    if (action === loginAction) setCodePurpose("email")
    if (action === signupAction) setCodePurpose("signup")
    if (action === forgotAction) setCodePurpose("recovery")
    run(action, formData)
  }

  return (
    <>
      <AccountExistsDialog
        open={accountExistsOpen}
        onLogin={() => {
          setAccountExistsOpen(false)
          setError("")
          setMode("login")
          window.history.replaceState({ authMode: "login" }, "", routes.getStarted)
        }}
      />
      <InvalidCredentialsDialog
        open={invalidOpen}
        onClose={() => {
          setInvalidOpen(false)
          setError("")
        }}
      />
      <NoAccountDialog
        open={noAccountOpen}
        onSignup={() => {
          setNoAccountOpen(false)
          setError("")
          setMode("signup")
          window.history.pushState({ authMode: "signup" }, "", routes.getStarted)
        }}
      />
      <section className="w-full max-w-[440px] rounded-[28px] border border-white/35 bg-white/15 px-8 py-8 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl lg:mr-16">
      <Link href={routes.home} className="mx-auto flex w-fit brightness-0 invert">
        <BrandMark name="CreaHive" size={36} />
      </Link>
      <h1 className="mt-6 text-center text-[2rem] font-semibold tracking-[-0.03em]">{titleFor(mode)}</h1>
      <p className="mt-2 text-center text-sm text-white/80">{subtitleFor(mode)}</p>
      {notice ? <p className="mt-3 text-center text-sm">{notice}</p> : null}
      {error ? (
        <p className="mt-3 text-center text-sm" role="alert">
          {error}
        </p>
      ) : null}

      {mode === "login" || mode === "signup" ? (
        <form data-hydrated={hydrated ? "true" : "false"} className="mt-6 space-y-4" onSubmit={(event) => submit(event, mode === "login" ? loginAction : signupAction)}>
          {mode === "signup" ? <RolePicker role={role} warnKey={roleWarnKey} onChange={setRole} /> : null}
          <label className="block text-sm">
            Email
            <input className={`${field} mt-1.5`} name="email" type="email" autoComplete="email" placeholder="Enter your email" required />
          </label>
          <label className="block text-sm" htmlFor="auth-password">
            Password
          </label>
          <span className="relative mt-1.5 block">
            <input
              id="auth-password"
              className={`${field} pr-12`}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder="Enter your password"
              minLength={8}
              required
            />
            <RippleButton
              type="button"
              className={`absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-full text-white/80 ${authHover}`}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((current) => !current)}
            >
              <EyeIcon open={showPassword} />
            </RippleButton>
          </span>
          {mode === "login" ? (
            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" defaultChecked className="size-4 accent-white" />
                Remember me
              </label>
              <RippleButton type="button" className={`rounded-full px-3 py-1 ${authHover}`} onClick={openForgot}>
                Forgot password?
              </RippleButton>
            </div>
          ) : null}
          <RippleButton className={authPrimary} type="submit" disabled={pending}>{mode === "login" ? authCopy.loginSubmit : authCopy.signupSubmit}</RippleButton>
        </form>
      ) : null}

      {mode === "forgot" ? (
        <form className="mt-6 space-y-3" onSubmit={(event) => submit(event, forgotAction)}>
          <input className={field} name="email" type="email" autoComplete="email" placeholder="Email" required />
          <RippleButton className={authPrimary} type="submit" disabled={pending}>{authCopy.forgotSubmit}</RippleButton>
        </form>
      ) : null}

      {mode === "verify" ? (
        <AuthCodeForm
          key={codePurpose}
          email={email}
          purpose={codePurpose}
          pending={pending}
          submitLabel={codePurpose === "recovery" ? authCopy.verifyResetSubmit : authCopy.verifySubmit}
          showResend
          onSubmit={(event) => submit(event, verifyAction)}
          onResend={() => {
            const formData = new FormData()
            formData.set("email", email)
            formData.set("purpose", codePurpose)
            run(resendAction, formData)
          }}
        />
      ) : null}

      {mode === "reset" ? (
        <form className="mt-6 space-y-3" onSubmit={(event) => submit(event, resetAction)}>
          <input className={field} name="password" type="password" autoComplete="new-password" placeholder="New password" minLength={8} required />
          <input className={field} name="confirm" type="password" autoComplete="new-password" placeholder="Confirm password" minLength={8} required />
          <RippleButton className={authPrimary} type="submit" disabled={pending}>{authCopy.resetSubmit}</RippleButton>
        </form>
      ) : null}

      {mode === "login" || mode === "signup" ? (
        <>
          <div className="mt-5 flex items-center gap-3 text-sm text-white/70">
            <span className="h-px flex-1 bg-white/30" />
            Or
            <span className="h-px flex-1 bg-white/30" />
          </div>
          <form className="mt-4" onSubmit={(event) => submit(event, googleAction)}>
            {mode === "signup" ? <input type="hidden" name="role" value={role ?? ""} /> : null}
            <RippleButton className={authOutline} type="submit" disabled={pending}>
              <GoogleMark />
              {mode === "signup" ? authCopy.googleSignup : authCopy.google}
            </RippleButton>
          </form>
          <div className="mt-7 border-t border-white/25 pt-5 text-center">
            <p className="text-[15px] text-white/85">
              {mode === "login" ? "Don't have an account?" : "Already have an account?"}
            </p>
            <RippleButton
              type="button"
              className={`${authOutline} mt-3 h-11`}
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
            >
              {mode === "login" ? "Sign up" : "Log in"}
            </RippleButton>
          </div>
        </>
      ) : null}
    </section>
    </>
  )
}

function titleFor(mode: Mode) {
  if (mode === "signup") return authCopy.signupTitle
  if (mode === "forgot") return authCopy.forgotTitle
  if (mode === "verify") return authCopy.verifyTitle
  if (mode === "reset") return authCopy.resetTitle
  return authCopy.loginTitle
}

function subtitleFor(mode: Mode) {
  if (mode === "signup") return authCopy.signupSubtitle
  if (mode === "login") return authCopy.loginSubtitle
  if (mode === "verify") return "Enter the 6-digit code from your email."
  if (mode === "forgot") return "We will send a reset code to your email."
  return "Choose a new password for your account."
}

"use server"

import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"
import { routes } from "@/config/routes"
import { authCopy, signupRoleCookie } from "@/features/auth/constants"
import { allowAuthAttempt } from "@/features/auth/rate-limit"
import {
  forgotSchema,
  googleSchema,
  loginSchema,
  resendSchema,
  resetSchema,
  signupSchema,
  verifySchema,
} from "@/features/auth/schemas"
import {
  loginWithPassword,
  resendLoginCode,
  resendSignupCode,
  saveNewPassword,
  sendPasswordReset,
  signOutCurrentUser,
  signUpWithPassword,
  startGoogleSignIn,
  verifyEmailCode,
} from "@/features/auth/service"
import type { AuthResult } from "@/features/auth/types"

/** Form actions for the get-started page. Each one checks the input again on the server. */

async function requestKey(action: string) {
  const headerStore = await headers()
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim()
  return `${action}:${forwarded || "local"}`
}

function originFrom(headerStore: Headers) {
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host")
  const proto = headerStore.get("x-forwarded-proto") ?? "http"
  return `${proto}://${host}`
}

function invalid(): AuthResult {
  return { ok: false, message: "Check the form and try again." }
}

function readSignupRole(formData: FormData) {
  const value = formData.get("role")
  if (value === "brand" || value === "creator") return value
  if (value === null || value === "") return "missing" as const
  return "invalid" as const
}

function requireSignupRole(formData: FormData): AuthResult | null {
  const role = readSignupRole(formData)
  if (role === "missing") return { ok: false, message: authCopy.roleRequired }
  if (role === "invalid") return invalid()
  return null
}

export async function loginAction(formData: FormData): Promise<AuthResult> {
  if (!allowAuthAttempt(await requestKey("login"))) return { ok: false, message: authCopy.tooMany }
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })
  if (!parsed.success) return invalid()
  return loginWithPassword(parsed.data.email, parsed.data.password)
}

export async function signupAction(formData: FormData): Promise<AuthResult> {
  if (!allowAuthAttempt(await requestKey("signup"))) return { ok: false, message: authCopy.tooMany }
  const roleError = requireSignupRole(formData)
  if (roleError) return roleError
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  })
  if (!parsed.success) return invalid()
  return signUpWithPassword(
    parsed.data.email,
    parsed.data.password,
    parsed.data.role,
    originFrom(await headers()),
  )
}

export async function forgotAction(formData: FormData): Promise<AuthResult> {
  if (!allowAuthAttempt(await requestKey("forgot"))) return { ok: false, message: authCopy.tooMany }
  const parsed = forgotSchema.safeParse({ email: formData.get("email") })
  if (!parsed.success) return invalid()
  return sendPasswordReset(parsed.data.email)
}

export async function verifyAction(formData: FormData): Promise<AuthResult> {
  if (!allowAuthAttempt(await requestKey("verify"))) return { ok: false, message: authCopy.tooMany }
  const parsed = verifySchema.safeParse({
    email: formData.get("email"),
    code: formData.get("code"),
    purpose: formData.get("purpose"),
  })
  if (!parsed.success) return invalid()
  return verifyEmailCode(parsed.data.email, parsed.data.code, parsed.data.purpose)
}

export async function resendAction(formData: FormData): Promise<AuthResult> {
  if (!allowAuthAttempt(await requestKey("resend"))) return { ok: false, message: authCopy.tooMany }
  const parsed = resendSchema.safeParse({
    email: formData.get("email"),
    purpose: formData.get("purpose"),
  })
  if (!parsed.success) return invalid()
  if (parsed.data.purpose === "recovery") return sendPasswordReset(parsed.data.email)
  if (parsed.data.purpose === "email") return resendLoginCode(parsed.data.email)
  return resendSignupCode(parsed.data.email, originFrom(await headers()))
}

export async function resetAction(formData: FormData): Promise<AuthResult> {
  if (!allowAuthAttempt(await requestKey("reset"))) return { ok: false, message: authCopy.tooMany }
  const parsed = resetSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  })
  if (!parsed.success) return invalid()
  return saveNewPassword(parsed.data.password)
}

/** Clears this browser session and returns to the start screen. */
export async function logoutAction() {
  await signOutCurrentUser()
  redirect(routes.getStarted)
}

export async function googleAction(formData: FormData): Promise<AuthResult> {
  if (!allowAuthAttempt(await requestKey("google"))) return { ok: false, message: authCopy.tooMany }
  if (formData.has("role")) {
    const roleError = requireSignupRole(formData)
    if (roleError) return roleError
  }
  const roleValue = formData.get("role")
  const parsed = googleSchema.safeParse({ role: roleValue ? roleValue : undefined })
  if (!parsed.success) return invalid()
  const intent = parsed.data.role ? "signup" : "login"
  const result = await startGoogleSignIn(originFrom(await headers()), intent)
  const cookieStore = await cookies()
  if (intent === "login") cookieStore.delete(signupRoleCookie)
  if (result.ok && parsed.data.role) {
    cookieStore.set(signupRoleCookie, parsed.data.role, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 15,
    })
  }
  return result
}

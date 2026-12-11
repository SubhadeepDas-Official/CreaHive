import { z } from "zod"
import { AUTH_OTP_LENGTH, AUTH_PASSWORD_MAX, AUTH_PASSWORD_MIN } from "@/features/auth/constants"

/** Shared input rules for the auth actions. */

const email = z.string().trim().email().max(254)
const password = z.string().min(AUTH_PASSWORD_MIN).max(AUTH_PASSWORD_MAX)
const role = z.enum(["brand", "creator"])
export const otpPurposeSchema = z.enum(["signup", "recovery", "email"])
export type OtpPurpose = z.infer<typeof otpPurposeSchema>

export const loginSchema = z.object({ email, password }).strict()
export const signupSchema = z.object({ email, password, role }).strict()
export const forgotSchema = z.object({ email }).strict()
export const resendSchema = z
  .object({
    email,
    purpose: otpPurposeSchema,
  })
  .strict()
export const verifySchema = z
  .object({
    email,
    code: z.string().regex(new RegExp(`^\\d{${AUTH_OTP_LENGTH}}$`)),
    purpose: otpPurposeSchema,
  })
  .strict()
export const resetSchema = z
  .object({
    password,
    confirm: z.string(),
  })
  .strict()
  .refine((value) => value.password === value.confirm, { path: ["confirm"] })

export const googleSchema = z.object({ role: role.optional() }).strict()

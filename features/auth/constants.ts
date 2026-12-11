/** Labels and limits for the get-started auth page. */

export const AUTH_PASSWORD_MIN = 8
export const AUTH_PASSWORD_MAX = 72
export const AUTH_OTP_LENGTH = 6
export const AUTH_RESEND_COOLDOWN_SECONDS = 60
export const AUTH_ATTEMPT_LIMIT = 8
export const AUTH_ATTEMPT_WINDOW_MS = 10 * 60 * 1000

export const signupRoleCookie = "creahive_signup_role"

export const authCopy = {
  loginTitle: "Welcome back!",
  loginSubtitle: "Sign in to hire creators or join a campaign.",
  signupTitle: "Create your account",
  signupSubtitle: "Join as a brand or a creator.",
  forgotTitle: "Reset your password",
  verifyTitle: "Enter the email code",
  resetTitle: "Choose a new password",
  loginSubmit: "Log in",
  signupSubmit: "Sign up",
  forgotSubmit: "Send reset code",
  verifySubmit: "Verify email",
  verifyResetSubmit: "Continue",
  resendCode: "Resend code",
  resetSubmit: "Save password",
  google: "Sign in with Google",
  googleSignup: "Sign up with Google",
  notConfigured: "Sign-in is not connected yet. Add the Supabase keys in .env.local.",
  tooMany: "Too many attempts. Wait a few minutes and try again.",
  invalidCredentialsTitle: "Invalid credentials",
  invalidCredentials: "Invalid credentials",
  noAccountTitle: "No account found",
  signupSent: "We sent a 6-digit code to your email. Enter it to finish signing up.",
  resetSent: "If an account exists for that email, we sent a reset code.",
  codeInvalid: "That code is not valid. Check it or request a new one.",
  passwordSaved: "Your password is updated. You can log in now.",
  googleFailed: "Google sign-in did not finish. Try again.",
  roleRequired: "Choose whether you are a brand or a creator. This is required.",
  generic: "Something went wrong. Try again.",
  accountExistsTitle: "Account already exists",
  accountExists: "Log in to access.",
} as const

/** What an auth action tells the form. The message is always safe to show. */

export type AuthResult =
  | { ok: true; next: "home" | "onboarding" | "verify" | "reset" | "sent" | "google" | "login"; url?: string }
  | { ok: false; message: string; popup?: "account-exists" | "invalid-credentials" }

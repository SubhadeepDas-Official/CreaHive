import type { ZodError } from "zod"

/** First Zod message for each field, including list items like portfolio_links.0. */

export function fieldErrorsOf(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const issue of error.issues) {
    const head = issue.path[0]
    const index = issue.path[1]
    if (typeof head !== "string") continue
    const key = typeof index === "number" ? `${head}.${index}` : head
    if (!errors[key]) errors[key] = issue.message
  }
  return errors
}

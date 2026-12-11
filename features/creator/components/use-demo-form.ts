"use client"

import type { z } from "zod"
import { DEMO_TOAST } from "@/features/creator/constants"
import { useDemoToast } from "@/features/creator/components/demo-toast"

/** Checks a form, then shows the demo toast. Returns an error string when the check fails. */

export function useDemoForm() {
  const toast = useDemoToast()
  return function submitDemo(schema: z.ZodType, value: unknown) {
    const parsed = schema.safeParse(value)
    if (!parsed.success) return parsed.error.issues[0]?.message ?? "Check the form and try again."
    toast(DEMO_TOAST)
    return null
  }
}

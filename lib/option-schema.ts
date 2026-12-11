import { z } from "zod"
import type { ProfileOption } from "@/config/profile-options"

/** Shared checks for any list of { id, label } options. */

type OptionList = readonly ProfileOption[]

function optionIds<const T extends OptionList>(options: T) {
  return options.map((item) => item.id) as [T[number]["id"], ...T[number]["id"][]]
}

/** The label for an option id. Unknown ids are shown as themselves. */
export function optionLabel(options: readonly { id: string; label: string }[] | undefined, id: string) {
  if (!options) return id
  return options.find((item) => item.id === id)?.label ?? id
}

/** One id from a shared option list. */
export function choiceSchema<const T extends OptionList>(options: T) {
  return z.enum(optionIds(options))
}

/** A list of ids from one option list, with no duplicates. */
export function choiceListSchema<const T extends OptionList>(options: T, min: number, max: number) {
  return z
    .array(choiceSchema(options))
    .min(min)
    .max(max)
    .refine((values) => new Set(values).size === values.length, {
      message: "Choose each option only once.",
    })
}

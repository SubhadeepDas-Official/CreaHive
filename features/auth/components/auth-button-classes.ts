/** Shared button classes on the auth card. Hover is a white fill with purple type. */

export const authFill = "border-white bg-white text-[#4c1d95]"

export const authHover =
  "cursor-pointer overflow-hidden transition-[background-color,color,border-color] hover:border-white hover:bg-white hover:text-[#4c1d95] active:bg-white active:text-[#4c1d95]"

const authFocus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"

export const authPrimary =
  `h-12 w-full rounded-full bg-white text-[15px] font-semibold text-neutral-950 disabled:opacity-60 ${authFocus} ${authHover}`

export const authOutline =
  `flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/45 text-[15px] font-semibold disabled:opacity-60 ${authFocus} ${authHover}`

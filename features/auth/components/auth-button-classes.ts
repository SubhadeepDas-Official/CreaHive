/** Shared button classes on the auth card. Hover is a white fill with purple type. */

export const authFill = "border-white bg-white text-[#4c1d95]"

export const authHover =
  "cursor-pointer overflow-hidden transition-[background-color,color,border-color] hover:border-white hover:bg-white hover:text-[#4c1d95] active:bg-white active:text-[#4c1d95]"

const authSubmit =
  "h-12 w-full rounded-xl border-[2.5px] border-black text-[15px] font-semibold text-zinc-950 shadow-[3px_3px_0_#111] disabled:opacity-60"

export const authPrimary = `${authSubmit} bg-[#ffe14a]`

export const authLoginSubmit = `${authSubmit} bg-[#c6f135]`

export const authSignupSubmit = `${authSubmit} bg-[#c4b5fd]`

export const authOutline =
  "flex h-12 w-full items-center justify-center gap-2 rounded-xl border-[2.5px] border-black bg-white text-[15px] font-semibold text-zinc-950 shadow-[3px_3px_0_#111] disabled:opacity-60"

export const authGoogle =
  "flex h-12 w-full items-center justify-center gap-2 rounded-xl border-[2.5px] border-black bg-[#7fd4ff] text-[15px] font-semibold text-zinc-950 shadow-[3px_3px_0_#111] disabled:opacity-60"

const authSwitch =
  "mt-3 flex h-11 w-full items-center justify-center rounded-xl border-[2.5px] border-black text-[15px] font-semibold text-zinc-950 shadow-[3px_3px_0_#111]"

export const authLoginSwitch = `${authSwitch} bg-[#c6f135]`

export const authSignupSwitch = `${authSwitch} bg-[#c4b5fd]`

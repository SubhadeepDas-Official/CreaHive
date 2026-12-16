import "server-only"

import { createAdminSupabase } from "@/server/admin-client"

/** Deletes the auth user. The action already confirmed this is the signed-in account. */
export async function deleteAuthUser(userId: string) {
  try {
    const { error } = await createAdminSupabase().auth.admin.deleteUser(userId)
    return error ? "The account could not be deleted. Try again." : null
  } catch {
    return "Account deletion is not configured yet."
  }
}

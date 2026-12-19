import { AuthPanel } from "@/features/auth/components/auth-panel"
import { AuthStage } from "@/features/auth/components/auth-stage"

/** Full-page auth layout. The hero grid sits behind the card. */

export function AuthScreen({
  initialMode,
  accountExists = false,
  invalidCredentials = false,
  noAccount = false,
}: {
  initialMode: "login" | "reset"
  accountExists?: boolean
  invalidCredentials?: boolean
  noAccount?: boolean
}) {
  return (
    <main className="min-h-screen text-zinc-950">
      <div className="flex min-h-screen flex-col px-5 py-8 sm:px-8 lg:px-12">
        <div className="flex flex-1 items-center justify-center lg:justify-between">
          <AuthStage />
          <AuthPanel
            initialMode={initialMode}
            accountExists={accountExists}
            invalidCredentials={invalidCredentials}
            noAccount={noAccount}
          />
        </div>
      </div>
    </main>
  )
}

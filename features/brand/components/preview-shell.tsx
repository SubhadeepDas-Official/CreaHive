"use client"

/** Development-only caller renders the real mock UI without changing an account role. */
import Link from "next/link"
import { DashboardShell } from "@/components/layout/dashboard-shell"
import { BrandUIProvider } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import type { DashboardShellData } from "@/types/dashboard"

export function BrandPreviewShell({
  shell,
  saved,
  children,
}: {
  shell: DashboardShellData
  saved: string[]
  children: React.ReactNode
}) {
  return (
    <DashboardShell shell={shell} role="brand" preview logout={async () => {}}>
      <BrandUIProvider initialSaved={saved} storageScope="preview" preview>
        <aside className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border-[2.5px] border-black bg-[#fff7c2] p-3 text-xs font-semibold text-zinc-950 shadow-[3px_3px_0_#111]">
          <p>Development mock preview · no account or data changes</p>
          <Link
            href={routes.creator}
            className="font-extrabold text-zinc-950 underline"
          >
            Open creator view
          </Link>
        </aside>
        {children}
      </BrandUIProvider>
    </DashboardShell>
  )
}

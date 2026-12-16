"use client"

import { Plus } from "lucide-react"
import { glassPanel } from "@/components/shared/glass"

/** An accessible add action that occupies a card slot in a responsive grid. */
export function AddCard({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`${glassPanel} flex min-h-56 min-w-0 items-center justify-center p-3 transition-colors hover:border-hive-lime focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hive-lime motion-reduce:transition-none`}
    >
      <Plus size={44} className="shrink-0 text-hive-lime" aria-hidden />
    </button>
  )
}

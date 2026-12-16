import { Bone } from "@/components/shared/skeleton-parts"

export function MessagesSkeleton({ role = "brand" }: { role?: "brand" | "creator" }) {
  return <section role="status" aria-label={`Loading ${role} messages`}><span className="sr-only">Loading messages</span><div aria-hidden="true" className="messaging-workspace dashboard-overlay">
    <div className="inbox-panel"><div className="inbox-heading"><Bone className="size-10 rounded-full" /><Bone className="h-5 w-28" /></div><div className="inbox-controls"><Bone className="h-10 w-full" /><div className="mt-4 flex justify-between"><Bone className="h-5 w-16" /><Bone className="h-5 w-20" /></div></div><div className="overflow-hidden">{Array.from({ length: 8 }, (_, i) => <div className="flex items-center gap-3 border-b border-current/5 p-5" key={i}><Bone className="size-10 shrink-0 rounded-full" /><div className="grid flex-1 gap-2"><Bone className="h-4 w-32" /><Bone className="h-3 w-full" /></div></div>)}</div></div>
    <div className="conversation-panel max-md:hidden"><div className="conversation-heading"><Bone className="size-10 rounded-full" /><div className="grid gap-2"><Bone className="h-5 w-48" /><Bone className="h-3 w-32" /></div></div><div className="flex flex-1 flex-col gap-7 p-6"><Bone className="h-20 w-3/4 rounded-2xl" /><Bone className="ml-auto h-16 w-2/3 rounded-2xl" /><Bone className="h-20 w-1/2 rounded-2xl" /><Bone className="ml-auto h-12 w-3/4 rounded-2xl" /></div><div className="p-5"><Bone className="h-28 w-full rounded-2xl" /></div></div>
  </div></section>
}

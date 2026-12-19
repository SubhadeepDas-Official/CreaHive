"use client"

import { Suspense, useId, useRef, useState, useSyncExternalStore, type MouseEvent } from "react"
import Link from "next/link"
import { ChevronDown, Clapperboard, Compass } from "lucide-react"
import { usePageParam } from "@/components/layout/use-page-param"
import { sectionMenus } from "@/config/dashboard-navigation"
import { routes } from "@/config/routes"
import { showSamePage } from "@/lib/instant-search"
import {
  CREATOR_CAMPAIGN_COUNTS_EVENT,
  readCreatorCampaignCounts,
} from "@/lib/creator-memberships"

function subscribeToCreatorCounts(onChange: () => void) {
  window.addEventListener(CREATOR_CAMPAIGN_COUNTS_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CREATOR_CAMPAIGN_COUNTS_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

/** A view on the page you are already looking at should not reload that page. */
function openView(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  desktop: boolean,
  closeMenu: () => void,
) {
  if (showSamePage(href)) event.preventDefault()
  if (!desktop) closeMenu()
}

/** Desktop disclosure and mobile popover use the same canonical submenu and URLs. */
export function BrandSectionNav(props: {
  section: keyof typeof sectionMenus
  layout: "side" | "bottom"
  pathname: string
  preview: boolean
  counts?: Record<string, number>
}) {
  const config = sectionMenus[props.section]
  const Icon = props.section === "explore" ? Compass : Clapperboard
  return (
    <Suspense
      fallback={
        <button
          type="button"
          className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-zinc-800"
          disabled
        >
          <Icon size={18} aria-hidden />
          {props.layout === "side" ? config.label : config.short}
        </button>
      }
    >
      <SectionDisclosure {...props} />
    </Suspense>
  )
}

function SectionDisclosure({
  section,
  layout,
  pathname,
  preview,
  counts,
}: {
  section: keyof typeof sectionMenus
  layout: "side" | "bottom"
  pathname: string
  preview: boolean
  counts?: Record<string, number>
}) {
  const config = sectionMenus[section]
  const Icon = section === "explore" ? Compass : Clapperboard
  const storedCounts = useSyncExternalStore(
    subscribeToCreatorCounts,
    readCreatorCampaignCounts,
    () => null,
  )
  const shownCounts = section === "creator-campaigns" ? storedCounts ?? counts : counts
  const tab = usePageParam("tab")
  const campaignView = usePageParam("view")
  const base = preview
    ? config.base.replace("/brand", "/preview/brand")
    : config.base
  const active = pathname === base || pathname.startsWith(`${base}/`)
  const onList = pathname === base
  const requestedView = onList ? tab : section === "campaigns" ? campaignView : null
  const selected = config.items.find((item) => item.id === requestedView)?.id ??
    (onList ? config.items[0].id : undefined)
  const desktop = layout === "side"
  const [disclosure, setDisclosure] = useState<{
    path: string
    open: boolean
  } | null>(null)
  const open =
    disclosure?.path === pathname ? disclosure.open : desktop && active
  const button = useRef<HTMLButtonElement>(null)
  const popover = useRef<HTMLDivElement>(null)
  const id = useId()
  function close() {
    setDisclosure({ path: pathname, open: false })
    if (!desktop && popover.current?.matches(":popover-open"))
      popover.current.hidePopover()
  }
  const createHref = preview
    ? routes.brandCampaignNew.replace(/^\/brand/, "/preview/brand")
    : routes.brandCampaignNew
  const creating =
    section === "campaigns" &&
    (pathname === `${base}/new` || pathname.startsWith(`${base}/new/`))
  const links = (
    <div className="grid gap-1" aria-label={config.viewsLabel}>
      {section === "campaigns" && (
        <Link
          href={createHref}
          prefetch={false}
          aria-current={creating ? "page" : undefined}
          onClick={(event) => openView(event, event.currentTarget.href, desktop, close)}
          className={`flex min-w-0 items-center rounded-lg px-3 py-2 text-sm font-semibold ${creating ? "border-[2.5px] border-black bg-[#ffe14a] text-zinc-950 shadow-[2px_2px_0_#111]" : "text-zinc-800 hover:bg-[#fff7c2]"}`}
        >
          Create new campaign
        </Link>
      )}
      {config.items.map((item) => {
        const current = active && selected === item.id
        return (
          <Link
            key={item.id}
            href={
              preview
                ? item.href.replace(/^\/brand/, "/preview/brand")
                : item.href
            }
            prefetch={false}
            aria-current={current ? (onList ? "page" : "location") : undefined}
            onClick={(event) => openView(event, event.currentTarget.href, desktop, close)}
            className={`flex min-w-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${current ? "border-[2.5px] border-black bg-[#ffe14a] text-zinc-950 shadow-[2px_2px_0_#111]" : "text-zinc-800 hover:bg-[#fff7c2]"}`}
          >
            <span>{item.label}</span>
            {shownCounts?.[item.id] !== undefined && (
              <span className="shrink-0 text-xs opacity-70">
                {shownCounts[item.id]}
              </span>
            )}
          </Link>
        )
      })}
    </div>
  )
  return (
    <div
      className={desktop ? "min-w-0" : "min-w-0 flex-1"}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault()
          close()
          button.current?.focus()
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-haspopup={desktop ? undefined : "dialog"}
        popoverTarget={desktop ? undefined : id}
        popoverTargetAction={desktop ? undefined : "toggle"}
        onClick={
          desktop
            ? () => setDisclosure({ path: pathname, open: !open })
            : undefined
        }
        className={`flex w-full rounded-2xl font-bold ${desktop ? "items-center gap-2 px-2.5 py-2.5 text-[13px]" : "flex-col items-center gap-1 px-1 py-2 text-[10px] leading-none"} ${active ? "border-[2.5px] border-black bg-[#ffe14a] text-zinc-950 shadow-[3px_3px_0_#111]" : "border-[2.5px] border-transparent text-zinc-800 hover:border-black hover:bg-[#fff7c2]"}`}
      >
        <Icon size={18} aria-hidden />
        <span className="whitespace-nowrap">{desktop ? config.label : config.short}</span>
        {desktop && (
          <ChevronDown
            size={16}
            aria-hidden
            className={`ml-auto shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        )}
      </button>
      {desktop ? (
        <div
          id={id}
          aria-hidden={!open}
          inert={!open}
          className="grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none"
          style={{
            gridTemplateRows: open ? "1fr" : "0fr",
            opacity: open ? 1 : 0,
          }}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="my-2 ml-5 border-l-[2.5px] border-black pl-2">
              {links}
            </div>
          </div>
        </div>
      ) : (
        <div
          ref={popover}
          id={id}
          popover="auto"
          role="dialog"
          aria-label={config.viewsLabel}
          onToggle={(event) =>
            setDisclosure({
              path: pathname,
              open: event.currentTarget.matches(":popover-open"),
            })
          }
          className="dashboard-overlay fixed inset-x-4 top-auto bottom-20 m-0 max-h-[70dvh] w-auto max-w-none overflow-y-auto rounded-xl border-[2.5px] border-black bg-white p-3 text-zinc-950 shadow-[4px_4px_0_#111]"
        >
          <h2 className="mb-2 px-3 text-sm font-semibold">{config.label}</h2>
          {links}
        </div>
      )}
    </div>
  )
}

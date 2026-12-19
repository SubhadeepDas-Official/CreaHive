"use client"

/** Discovery, shortlist, eligibility-aware invites, and a profile placeholder all use local mock data. */
import { useRouter } from "next/navigation"
import { usePageParam } from "@/components/layout/use-page-param"
import { showSamePage } from "@/lib/instant-search"
import { brandExploreNavigation } from "@/config/dashboard-navigation"
import { useMemo, useState } from "react"
import Link from "next/link"
import { routes } from "@/config/routes"
import { formatPaise } from "@/lib/money"
import { launchMonthLabel } from "@/features/brand/creator-lists"
import { ChevronLeft, Heart, Plus } from "lucide-react"
import { CreatorCard } from "@/components/shared/creator-card"
import { Dialog } from "@/components/shared/dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { AddCreatorsDialog } from "./add-creators-dialog"
import { AddCard } from "@/components/shared/add-card"
import { PageHeader } from "@/components/shared/page-header"
import { ghostButton, limeButton } from "@/components/shared/glass"
import { CreatorDiscoveryControls } from "@/features/brand/components/creator-discovery-controls"
import { CreatorListEditor } from "./creator-list-editor"
import { CreatorListManager } from "./creator-list-manager"
import { SaveCreatorListsDialog } from "./save-creator-lists-dialog"
import { creatorFilterDefaults } from "@/features/brand/constants"
import { InviteDialog } from "@/features/brand/components/invite-dialog"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { mixedCardFills } from "@/features/brand/card-fills"
import { filterCreators } from "@/features/brand/filter"
import { creatorProfile } from "@/features/brand/presentation"
import type {
  BrandCreator,
  BrandData,
  CreatorFilters as Filters,
  CreatorSort,
  CreatorList,
} from "@/features/brand/types"

export function BrandExploreScreen({ data }: { data: BrandData }) {
  const router = useRouter()
  const tabParam = usePageParam("tab")
  const listParam = usePageParam("list")
  const tab = brandExploreNavigation.find((item) => item.id === tabParam)?.id ?? "all"
  const [invite, setInvite] = useState<BrandCreator | null>(null),
    [profile, setProfile] = useState<BrandCreator | null>(null)
  const [filters, setFilters] = useState<Filters>({ ...creatorFilterDefaults })
  const [sort, setSort] = useState<CreatorSort>("followers-desc")
  const { saved, lists, href, removeFromList, removeCreatorsFromList, addCreatorsToList, storageError, storageReady } = useBrandUI()
  const selectedId = tab === "shortlist" ? listParam : null
  const [memberSelection, setMemberSelection] = useState<{ listId: string; ids: string[] }>({ listId: "", ids: [] })
  function openList(id?: string) {
    setMemberSelection({ listId: "", ids: [] })
    const target = href(routes.brandExploreView("shortlist", id))
    if (!showSamePage(target)) router.push(target, { scroll: false })
  }
  const [saveCreator, setSaveCreator] = useState<BrandCreator | null>(null)
  const [editor, setEditor] = useState<{ list?: CreatorList; creatorId?: string } | null>(null)
  const selectedList = lists.find((list) => list.id === selectedId)
  const [addingToId, setAddingToId] = useState<string | null>(null)
  const members = data.creators.filter((creator) => selectedList?.creatorIds.includes(creator.id))
  const memberCount = members.length
  const selectedMembers = memberSelection.listId === selectedList?.id
    ? memberSelection.ids.filter((id) => members.some((creator) => creator.id === id))
    : []
  const showCreators = tab === "all" || !!selectedList
  const visible = useMemo(
    () =>
      filterCreators(
        data.creators.filter(
          (item) => tab === "all" || !!selectedList?.creatorIds.includes(item.id)
        ),
        filters,
        sort
      ),
    [data.creators, tab, selectedList, filters, sort]
  )
  const cardFills = tab === "all" ? mixedCardFills(visible.map((item) => item.id)) : []
  return (
    <div className="grid gap-4">
      {!selectedList && <PageHeader
        title={tab === "all" ? "Explore creators" : "My lists"}
        hideHeading={tab !== "all"}
        subtitle="Find a voice that fits your next campaign."
        action={
          <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={`${limeButton} gap-2`} disabled={!storageReady} onClick={() => setEditor({})}><Plus size={18} aria-hidden />Create list</button>
          {showCreators && <CreatorDiscoveryControls
            filters={filters}
            sort={sort}
            resultCount={visible.length}
            onFilter={(key, value) =>
              setFilters((current) => ({ ...current, [key]: value }))
            }
            onReset={() => setFilters({ ...creatorFilterDefaults })}
            onSort={setSort}
          />}
          </div>
        }
      />}
      {tab === "all" && <p className="text-sm text-white/60">All creators</p>}
      {storageError && <p role="status" className="text-sm text-amber-300">{storageError}</p>}
      {selectedList && <div className="grid gap-3"><div className="flex flex-wrap items-center gap-3"><button type="button" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/10 p-0 text-white" aria-label="Back to My lists" title="Back to My lists" onClick={() => openList()}><ChevronLeft size={20} className="shrink-0" style={{ color: "var(--color-hive-lime)" }} aria-hidden /></button><h1 className="text-lg font-semibold break-words">{selectedList.name}</h1><button className={ghostButton} onClick={() => setEditor({ list: selectedList })}>Edit list details</button>
      {data.creators.some((creator) => selectedList.creatorIds.includes(creator.id)) && <Link className={limeButton} href={href(routes.brandCampaignFromList(selectedList.id))}>Use for campaign</Link>}
      </div><p className="whitespace-pre-wrap break-words text-sm text-white/70">{selectedList.details}</p>
      <p className="text-sm text-white/70">{launchMonthLabel(selectedList.launchMonth)} · Estimated budget: {selectedList.budgetPaise === null ? "Not set" : formatPaise(selectedList.budgetPaise)}</p></div>}
      {selectedList && <section className="grid gap-3" aria-label="Edit list creators">
        <p className="text-sm text-white/70">Add or remove creators below. Changes are saved in this browser immediately and only affect this list.</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm font-medium">Creators in list ({memberCount}) · {selectedMembers.length} selected</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={ghostButton} disabled={!memberCount || selectedMembers.length === memberCount} onClick={() => setMemberSelection({ listId: selectedList.id, ids: members.map((creator) => creator.id) })}>Select all</button>
            <button type="button" className={ghostButton} disabled={!selectedMembers.length} onClick={() => setMemberSelection({ listId: selectedList.id, ids: [] })}>Clear selection</button>
            <button type="button" className="inline-flex h-11 items-center justify-center rounded-full bg-red-600 px-4 text-sm font-semibold text-[#fff] hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40" disabled={!selectedMembers.length} onClick={() => {
              removeCreatorsFromList(selectedMembers, selectedList.id)
              setMemberSelection({ listId: selectedList.id, ids: [] })
            }}>Remove selected{selectedMembers.length ? ` (${selectedMembers.length})` : ""}</button>
          </div>
        </div>
      </section>}
      {!showCreators ? <CreatorListManager creators={data.creators} onOpen={(id) => { openList(id); setFilters({ ...creatorFilterDefaults }) }} onEdit={(list) => setEditor({ list })} /> : <>
      <p className="text-xs text-white/60">{visible.length} creators match</p>
      {visible.length || selectedList ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((creator, index) => (
            <CreatorCard
              compact
              key={creator.id}
              fill={cardFills[index]}
              profile={creatorProfile(creator)}
              onView={() => setProfile(creator)}
              selection={selectedList && <label className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-white/25 bg-white/10">
                <input
                  type="checkbox"
                  aria-label={`Select ${creator.display_name} for removal`}
                  className="size-5 accent-[#c6f135]"
                  checked={selectedMembers.includes(creator.id)}
                  onChange={(event) => {
                    const checked = event.target.checked
                    setMemberSelection((current) => {
                      const ids = current.listId === selectedList.id ? current.ids : []
                      return { listId: selectedList.id, ids: checked ? [...new Set([...ids, creator.id])] : ids.filter((id) => id !== creator.id) }
                    })
                  }}
                />
              </label>}
              footer={selectedList ? (
                <button type="button" className={ghostButton} onClick={() => {
                  removeFromList(creator.id, selectedList.id)
                  setMemberSelection((current) => ({ ...current, ids: current.ids.filter((id) => id !== creator.id) }))
                }}>Remove from this list</button>
              ) : (
                <div className="grid gap-2"><div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={saved.includes(creator.id)}
                    aria-label={`Manage lists for ${creator.display_name}`}
                    onClick={() => setSaveCreator(creator)}
                    className="grid size-11 shrink-0 place-items-center rounded-full border border-white/30 text-hive-lime"
                  >
                    <Heart
                      size={18}
                      fill={
                        saved.includes(creator.id) ? "currentColor" : "none"
                      }
                    />
                  </button>
                  <button
                    type="button"
                    className={`${limeButton} min-w-0 flex-1`}
                    style={{ fontSize: 12, paddingInline: 12 }}
                    onClick={() => setInvite(creator)}
                  >
                    Invite to campaign
                  </button>
                </div>
                </div>
              )}
            />
          ))}
          {selectedList && <AddCard label="Add creators" onClick={() => setAddingToId(selectedList.id)} />}
        </div>
      ) : (
        <EmptyState
          title={
            selectedList
              ? "No creators in this view"
              : "No creators match"
          }
          body={selectedList ? "Use the plus card to add creators to this list." : "Try another filter, or save creators with the heart button."}
        />
      )}
      </>}
      {selectedList && addingToId === selectedList.id && <AddCreatorsDialog
        list={selectedList}
        creators={data.creators}
        onClose={() => setAddingToId(null)}
        onAdd={(ids) => { addCreatorsToList(ids, selectedList.id); setAddingToId(null) }}
      />}
      {editor && <CreatorListEditor key={editor.list?.id ?? "new"} {...editor} onClose={() => setEditor(null)} onSaved={(id) => { setEditor(null); openList(id); setFilters({ ...creatorFilterDefaults }) }} />}
      {saveCreator && <SaveCreatorListsDialog creator={saveCreator} onClose={() => setSaveCreator(null)} onNew={() => { setEditor({ creatorId: saveCreator.id }); setSaveCreator(null) }} />}
      <InviteDialog
        creator={invite}
        campaigns={data.campaigns}
        onClose={() => setInvite(null)}
      />
      <Dialog
        open={!!profile}
        title={profile?.display_name ?? "Creator profile"}
        onClose={() => setProfile(null)}
      >
        {profile && (
          <div className="grid gap-3">
            <CreatorCard profile={creatorProfile(profile)} />
            <p className="text-sm">{profile.bio}</p>
            {profile.portfolio_links.map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-hive-lime underline"
              >
                View portfolio
              </a>
            ))}
          </div>
        )}
      </Dialog>
    </div>
  )
}

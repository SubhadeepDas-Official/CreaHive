/** Run with node scripts/check-brand-ui.mjs. No extra test dependencies. */
import fs from "node:fs"
import path from "node:path"
import { runInNewContext } from "node:vm"
import Module, { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import assert from "node:assert/strict"
import { test } from "node:test"
import ts from "typescript"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"

const requireModule = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, "..")
const resolve = Module._resolveFilename
Module._resolveFilename = function (id, ...args) {
  return resolve.call(
    this,
    id.startsWith("@/") ? path.join(root, id.slice(2)) : id,
    ...args
  )
}
for (const extension of [".ts", ".tsx"]) {
  Module._extensions[extension] = (mod, filename) => {
    const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    }).outputText
    mod._compile(code, filename)
  }
}
let currentSearch = ""
const load = Module._load
Module._load = function (id, ...args) {
  if (id === "next/navigation")
    return { useSearchParams: () => new URLSearchParams(currentSearch), usePathname: () => "/brand", useRouter: () => ({ prefetch() {} }) }
  return load.call(this, id, ...args)
}
const get = (file) => requireModule(path.join(root, file))
const { mockBrandData } = get("features/brand/mock-data.ts")
const data = { ...mockBrandData, now: new Date().toISOString() }
const { campaignStatuses } = get("features/campaigns/campaign-status.ts")
const { campaignFunding } = get("lib/platform-fees.ts")
const { PLATFORM_COMMISSION_PERCENT, MIN_PAY_PER_CREATOR_PAISE } = get(
  "config/platform-settings.ts"
)
const { fromKolkataInput, toKolkataInput } = get("lib/format.ts")
const { campaignFormValues } = get("features/brand/campaign-form-values.ts")
const { campaignFormSchema, campaignAudienceSchema, billingSchema } = get(
  "features/brand/schemas.ts"
)
const { eligibilityReason } = get("lib/campaign-eligibility.ts")
const { filterCreators } = get("features/brand/filter.ts")
const { brandAnalytics } = get("features/brand/analytics.ts")
const { BrandUIProvider } = get(
  "features/brand/components/brand-ui-provider.tsx"
)
const { DemoToastProvider } = get("components/shared/demo-toast.tsx")
const { BrandPageSkeleton } = get("features/brand/components/page-skeleton.tsx")
const { ShellSkeletonFrame } = get("components/layout/shell-skeleton-frame.tsx")
const { dashboardNavigation } = get("config/dashboard-navigation.ts")
const render = (child) =>
  renderToStaticMarkup(
    React.createElement(
      DemoToastProvider,
      null,
      React.createElement(
        BrandUIProvider,
        { initialSaved: data.shortlist },
        child
      )
    )
  )

test("fixtures cover every status with valid references, held spots, and fixed agreed pay", () => {
  assert.deepEqual(
    new Set(data.campaigns.map((item) => item.status)),
    new Set(campaignStatuses)
  )
  assert.equal(data.creators.length, 15)
  const held = [
    "accepted",
    "submitted",
    "revision_requested",
    "approved",
    "paid",
  ]
  for (const campaign of data.campaigns) {
    assert.ok(
      campaign.pay_per_creator_paise >= 50000 &&
        campaign.pay_per_creator_paise <= 500000
    )
    assert.equal(
      data.memberships.filter(
        (item) => item.campaignId === campaign.id && held.includes(item.status)
      ).length,
      campaign.spots_held
    )
  }
  for (const member of data.memberships) {
    assert.ok(data.creators.some((item) => item.id === member.creatorId))
    assert.equal(
      member.agreedPayPaise,
      data.campaigns.find((item) => item.id === member.campaignId)
        .pay_per_creator_paise
    )
  }
  for (const transaction of data.transactions)
    assert.equal(
      transaction.grossPaise,
      transaction.feePaise + transaction.netPaise
    )
})

test("funding adds the configured commission without reducing creator payouts", () => {
  const result = campaignFunding(150000, 4)
  assert.equal(result.creatorPayouts, 600000)
  assert.equal(
    result.platformFee,
    Math.round((600000 * PLATFORM_COMMISSION_PERCENT) / 100)
  )
  assert.equal(result.totalDue, result.creatorPayouts + result.platformFee)
})

test("IST editing roundtrips across a UTC date boundary", () => {
  const utc = "2026-12-11T20:45:00.000Z"
  assert.equal(toKolkataInput(utc), "2026-12-12T02:15")
  assert.equal(fromKolkataInput(toKolkataInput(utc)), utc)
  assert.equal(fromKolkataInput(""), "")
})

test("campaign validation accepts a draft, rejects underpayment and past deadlines", () => {
  const defaults = campaignFormValues(
    data.now,
    data.campaigns.find((item) => item.status === "draft")
  )
  const candidate = {
    ...defaults,
    apply_deadline: fromKolkataInput(defaults.apply_deadline),
  }
  assert.ok(campaignFormSchema.safeParse(candidate).success)
  assert.ok(
    !campaignAudienceSchema.safeParse({
      ...candidate,
      pay_per_creator_rupees: MIN_PAY_PER_CREATOR_PAISE / 100 - 1,
    }).success
  )
  assert.ok(
    !campaignFormSchema.safeParse({
      ...candidate,
      apply_deadline: "2020-01-01T00:00:00.000Z",
    }).success
  )
  assert.ok(
    !campaignFormSchema.safeParse({
      ...candidate,
      required_niches: ["invented"],
    }).success
  )
  assert.ok(
    !campaignFormSchema.safeParse({ ...candidate, required_languages: [] })
      .success
  )
})

test("billing permits optional GST and rejects incomplete or malformed details", () => {
  const values = {
    company: "Demo brand",
    gst: "",
    address: "Sample address, Mumbai",
  }
  assert.ok(billingSchema.safeParse(values).success)
  assert.ok(!billingSchema.safeParse({ ...values, gst: "INVALID" }).success)
  assert.ok(!billingSchema.safeParse({ ...values, address: "" }).success)
})

test("creator discovery combines filters and sorts numeric prices", () => {
  const filters = {
    query: "",
    city: "",
    state: "any",
    niche: "any",
    language: "any",
    followersMin: "",
    followersMax: "",
    priceMin: "",
    priceMax: "",
    turnaround: "",
  }
  const sorted = filterCreators(data.creators, filters, "price-asc")
  assert.equal(sorted.length, 15)
  assert.ok(
    sorted.every(
      (item, index) =>
        index === 0 ||
        sorted[index - 1].starting_price_paise <= item.starting_price_paise
    )
  )
  const result = filterCreators(data.creators, {
    ...filters,
    city: "koch",
    state: "kerala",
    niche: "beauty",
    language: "hindi",
    priceMin: "1500",
    priceMax: "2500",
    turnaround: "6",
    followersMin: "10000",
    followersMax: "12000",
  })
  assert.deepEqual(
    result.map((item) => item.display_name),
    ["Kavya Nair"]
  )
  assert.equal(
    filterCreators(data.creators, { ...filters, query: "nonexistent" }).length,
    0
  )
  const live = data.campaigns.find((item) => item.status === "live")
  assert.equal(eligibilityReason(live, data.creators[6]), null)
  assert.ok(eligibilityReason(live, data.creators[7]))
  assert.ok(eligibilityReason(live, data.creators[14]))
})

test("analytics handles zero records and reconciles funding with transactions", () => {
  const metrics = brandAnalytics(data)
  assert.equal(
    metrics.total,
    data.transactions
      .filter((item) => item.kind === "funding")
      .reduce((sum, item) => sum + item.grossPaise, 0)
  )
  assert.equal(metrics.delivered, 9)
  const empty = brandAnalytics({
    ...data,
    campaigns: [],
    memberships: [],
    transactions: [],
  })
  assert.equal(empty.costPerVideo, 0)
  assert.equal(empty.approvalRate, 0)
  assert.equal(empty.hired, 0)
})

test("all brand screens render and loading views have accessible noninteractive placeholders", () => {
  const cases = [
    ["home-screen", "BrandHomeScreen"],
    ["campaigns-screen", "BrandCampaignsScreen"],
    ["explore-screen", "BrandExploreScreen"],
    ["messages-screen", "BrandMessagesScreen"],
    ["payments-screen", "BrandPaymentsScreen"],
    ["analytics-screen", "BrandAnalyticsScreen"],
    ["notifications-screen", "BrandNotificationsScreen"],
    ["settings-screen", "BrandSettingsScreen"],
    ["profile-screen", "BrandProfileScreen"],
  ]
  for (const [file, name] of cases)
    assert.ok(
      render(
        React.createElement(
          get(`features/brand/components/${file}.tsx`)[name],
          { data }
        )
      ).includes("<h1")
    )
  const { BrandWorkspaceScreen } = get(
    "features/brand/components/workspace-screen.tsx"
  )
  for (const campaign of data.campaigns)
    assert.ok(
      render(
        React.createElement(BrandWorkspaceScreen, { campaign, data })
      ).includes(campaign.title)
    )
  const { CampaignForm } = get("features/brand/components/campaign-form.tsx")
  assert.ok(
    render(React.createElement(CampaignForm, { now: data.now })).includes(
      "New campaign"
    )
  )
  for (const screen of [
    "home",
    "campaigns",
    "workspace",
    "new",
    "edit",
    "explore",
    "messages",
    "payments",
    "analytics",
    "profile",
    "notifications",
    "settings",
  ]) {
    const markup = renderToStaticMarkup(
      React.createElement(BrandPageSkeleton, { screen })
    )
    assert.ok(markup.includes(`aria-label="Loading brand ${screen}"`))
    assert.ok(markup.includes('aria-hidden="true"'))
    assert.ok(markup.includes("motion-safe:animate-pulse"))
    assert.ok(!/<(?:button|input|a)\b/.test(markup))
  }
  const shell = renderToStaticMarkup(
    React.createElement(ShellSkeletonFrame, { role: "brand" })
  )
  assert.equal(dashboardNavigation.brand.length, 7)
  assert.equal((shell.match(/size-\[18px\]/g) || []).length, 14)
})

// Dashboard cards are concise links; full review actions belong in the workspace.
test("dashboard review previews link to limited submissions without full review controls", () => {
  const { SubmissionsToReview } = get(
    "features/brand/components/submissions-to-review.tsx"
  )
  const html = render(React.createElement(SubmissionsToReview, { data }))
  assert.ok(html.includes('id="submissions-to-review"'))
  assert.ok(html.includes("Arjun Mehta"))
  assert.ok(html.includes("Neha Singh"))
  assert.ok(!html.includes("Aditi Rao"))
  assert.ok(html.includes("View all submissions"))
  assert.ok(!html.includes("Rohan Kapoor"))
  assert.ok(!html.includes(">Approve</button>"))
  assert.ok(!html.includes("Video preview"))
  for (const membership of data.memberships.filter(
    (item) => item.status === "submitted"
  ).slice(0, 2)) {
    assert.ok(
      html.includes(
        `/brand/campaigns/${membership.campaignId}?tab=submissions#submission-${membership.id}`
      )
    )
  }
})

// Prevent duplicate overview/stat cards from reappearing beside the detailed panel.
test("home has one active campaign panel beside reviews and above actions", () => {
  const { BrandHomeScreen } = get("features/brand/components/home-screen.tsx")
  const html = render(React.createElement(BrandHomeScreen, { data }))
  assert.equal((html.match(/>Active campaigns<\//g) || []).length, 1)
  assert.equal((html.match(/>Submissions to review<\//g) || []).length, 1)
  assert.ok(
    html.indexOf('id="active-campaigns-heading"') <
      html.indexOf('id="submissions-review-heading"')
  )
  assert.ok(
    html.indexOf('id="submissions-review-heading"') <
      html.indexOf('aria-label="Action needed"')
  )
  assert.ok(
    html.includes(
      data.campaigns.find((item) => item.status === "live").deliverables
    )
  )
})

// Funding is counted once, and IST determines which year and month receive it.
test("yearly brand spending groups funding in IST and leaves empty years at zero", () => {
  const { brandYearlySpending } = get("features/brand/spending.ts")
  const funding = data.transactions.find((item) => item.kind === "funding")
  const ledger = {
    ...data,
    now: "2026-12-12T06:00:00.000Z",
    brand: { ...data.brand, founded_year: 2024 },
    transactions: [
      {
        ...funding,
        id: "year-boundary",
        grossPaise: 100000,
        at: "2025-12-31T20:00:00.000Z",
      },
      {
        ...funding,
        id: "prior-year",
        grossPaise: 50000,
        at: "2025-01-05T10:00:00.000Z",
      },
      {
        ...funding,
        id: "payout",
        kind: "payout",
        grossPaise: 900000,
        at: "2026-01-01T00:00:00.000Z",
      },
    ],
  }
  const years = brandYearlySpending(ledger)
  assert.deepEqual(
    years.map((item) => item.year),
    [2026, 2025, 2024]
  )
  assert.equal(years[0].monthsPaise[0], 100000)
  assert.equal(years[0].totalPaise, 100000)
  assert.equal(years[1].monthsPaise[0], 50000)
  assert.deepEqual(years[2].monthsPaise, Array(12).fill(0))
  assert.ok(
    years.every(
      (item) =>
        item.monthsPaise.length === 12 &&
        item.monthsPaise.reduce((sum, value) => sum + value, 0) ===
          item.totalPaise
    )
  )
  const actual = brandYearlySpending(data)
  assert.equal(
    actual.reduce((sum, item) => sum + item.totalPaise, 0),
    brandAnalytics(data).total
  )
})

// Approved payouts remain distinct from unpaid work that still needs delivery or review.
test("pending payments reconcile per campaign and exclude paid creators", () => {
  const { brandPendingPayments } = get("features/brand/pending-payments.ts")
  const { brandTotals } = get("features/brand/presentation.ts")
  const sections = brandPendingPayments(data)
  const ready = sections.find((item) => item.id === "ready")
  const review = sections.find((item) => item.id === "review")
  const progress = sections.find((item) => item.id === "progress")
  assert.equal(ready.totalPaise, brandTotals(data).pending)
  assert.equal(ready.totalPaise, 200000)
  assert.equal(review.totalPaise, 800000)
  assert.equal(progress.totalPaise, 400000)
  assert.equal(review.groups.length, 2)
  assert.equal(
    review.groups.find((item) => item.campaign.id === "winter-care").totalPaise,
    600000
  )
  for (const section of sections) {
    assert.equal(
      section.groups.reduce((sum, group) => sum + group.totalPaise, 0),
      section.totalPaise
    )
    assert.ok(
      section.groups.every((group) =>
        group.items.every((item) => item.membership.status !== "paid")
      )
    )
  }
  const empty = brandPendingPayments({
    ...data,
    campaigns: [],
    memberships: [],
  })
  assert.ok(
    empty.every(
      (section) =>
        section.totalPaise === 0 &&
        section.count === 0 &&
        section.groups.length === 0
    )
  )
})

// Large record sets must not turn Home into nested scroll containers or hide totals.
test("brand dashboard caps previews, keeps full counts and links to complete lists", () => {
  const { BrandHomeScreen } = get("features/brand/components/home-screen.tsx")
  const live = data.campaigns.find((item) => item.status === "live")
  const submitted = data.memberships.find((item) => item.status === "submitted")
  const many = {
    ...data,
    campaigns: Array.from({ length: 10 }, (_, i) => ({ ...live, id: `preview-${i}`, title: `Campaign ${i}` })),
    memberships: Array.from({ length: 10 }, (_, i) => ({ ...submitted, id: `submission-${i}`, campaignId: `preview-${i}` })),
    notifications: Array.from({ length: 10 }, (_, i) => ({ ...data.notifications[0], id: `note-${i}`, title: `Activity ${i}`, campaignId: `preview-${i}` })),
  }
  const html = render(React.createElement(BrandHomeScreen, { data: many }))
  assert.ok(html.includes('aria-label="10 active campaigns"'))
  assert.equal((html.match(/aria-label="Review [^"]+submission for/g) || []).length, 2)
  assert.ok(html.includes("Activity 2"))
  assert.ok(!html.includes("Activity 3"))
  for (const href of ["/brand/campaigns?tab=live", "/brand/campaigns?tab=attention", "/brand/campaigns?tab=review", "/brand/payments", "/brand/notifications", "/brand/analytics"])
    assert.ok(html.includes(`href="${href}"`), href)
  // The retained calendar menu is the only vertical scroll surface on brand Home.
  assert.equal((html.match(/overflow-y-auto/g) || []).length, 1)
  const { brandDashboardActions } = get("features/brand/dashboard-actions.ts")
  assert.equal(brandDashboardActions(many).length, 10)
  const { BrandHomeActions } = get("features/brand/components/home-actions.tsx")
  const actions = render(React.createElement(BrandHomeActions, { data: many }))
  assert.equal((actions.match(/href="\/brand\/campaigns\/preview-/g) || []).length, 6)
})

test("creator dashboard caps previews and retains only calendar scrolling", () => {
  const { HomeScreen } = get("features/creator/components/home-screen.tsx")
  const rows = Array.from({ length: 10 }, (_, i) => ({ id: String(i), title: `Work ${i}`, href: `/creator/campaigns/${i}`, brandName: "Brand", payLabel: "₹500", deliverables: "One video", statusLabel: "Invited", tone: "amber", detail: "Review invite", amountLabel: "₹500", when: "Today" }))
  const home = {
    name: "Creator", activeCampaigns: rows, actions: rows, pendingEarnings: { totalLabel: "₹5,000", campaigns: rows },
    earningYears: [{ year: 2026, months: Array(12).fill(0) }], monthPayouts: [], nowYear: 2026, nowMonth: 12,
    recommended: rows.map((item) => ({ ...item, spotsLabel: "1 spot", deadlineLabel: "Tomorrow" })), activity: rows,
  }
  const html = render(React.createElement(HomeScreen, { home }))
  assert.ok(html.includes('aria-label="10 active campaigns"'))
  assert.ok(html.includes("₹5,000"))
  assert.ok(!html.includes("Work 6"))
  assert.equal((html.match(/overflow-y-auto/g) || []).length, 2)
  for (const href of ["/creator/campaigns?tab=active", "/creator/campaigns?tab=attention", "/creator/earnings", "/creator/explore", "/creator/notifications"])
    assert.ok(html.includes(`href="${href}"`), href)
})

test("full task and review destinations include records beyond dashboard previews", () => {
  const { MyCampaignsScreen } = get("features/creator/components/my-campaigns-screen.tsx")
  const base = { id: "1", href: "/creator/campaigns/1", title: "Approved task", status: "approved", statusLabel: "Approved", tone: "emerald", brandName: "Brand", payLabel: "₹500" }
  const html = render(React.createElement(MyCampaignsScreen, { initialTab: "attention", campaigns: [base, { ...base, id: "2", title: "Ongoing accepted work", status: "accepted" }] }))
  assert.ok(html.includes("Approved task"))
  assert.ok(!html.includes("Ongoing accepted work"))
  const { BrandCampaignsScreen } = get("features/brand/components/campaigns-screen.tsx")
  const review = render(React.createElement(BrandCampaignsScreen, { data, initialTab: "review" }))
  assert.ok(review.includes("Winter care essentials"))
  assert.ok(review.includes("Everyday serum stories"))
  assert.ok(!review.includes("Festive skincare kit"))
})

test("brand campaign navigation is a vertical disclosure with canonical links and counts", () => {
  const { BrandSectionNav } = get("components/layout/brand-section-nav.tsx")
  const { brandCampaignNavigation } = get("config/dashboard-navigation.ts")
  const { brandCampaignsFor } = get("features/brand/campaign-views.ts")
  const counts = Object.fromEntries(brandCampaignNavigation.map((view) => [view.id, brandCampaignsFor(data, view.id).length]))
  const html = render(React.createElement(BrandSectionNav, { section: "campaigns", layout: "side", pathname: "/brand/campaigns", preview: false, counts }))
  assert.ok(html.includes('aria-expanded="true"'))
  assert.ok(html.includes('grid-template-rows:1fr'))
  assert.ok(html.includes("duration-200"))
  assert.ok(html.includes("motion-reduce:transition-none"))
  assert.equal((html.match(/href="\/brand\/campaigns\?tab=/g) || []).length, 7)
  assert.equal(counts.completed, 2)
  assert.equal(counts.attention, 3)
  assert.equal(counts.review, 2)
  const collapsed = render(React.createElement(BrandSectionNav, { section: "campaigns", layout: "side", pathname: "/brand", preview: true }))
  assert.ok(collapsed.includes('aria-expanded="false"'))
  assert.ok(collapsed.includes('grid-template-rows:0fr'))
  assert.ok(collapsed.includes('inert=""'))
  assert.ok(collapsed.includes('/preview/brand/campaigns?tab=live'))
  const mobile = render(React.createElement(BrandSectionNav, { section: "campaigns", layout: "bottom", pathname: "/brand", preview: false }))
  assert.ok(mobile.includes('popover="auto"'))
  assert.ok(/popovertarget=/i.test(mobile))
  const { BrandCampaignsScreen } = get("features/brand/components/campaigns-screen.tsx")
  const content = render(React.createElement(BrandCampaignsScreen, { data, initialTab: "review" }))
  assert.ok(!content.includes('role="tablist"'))
  assert.ok(content.includes("Submissions to review"))
})

test("campaign cards retain the originating submenu through workspace tabs and editing", () => {
  const { BrandSectionNav } = get("components/layout/brand-section-nav.tsx")
  const { BrandCampaignsScreen } = get("features/brand/components/campaigns-screen.tsx")
  const { BrandWorkspaceScreen } = get("features/brand/components/workspace-screen.tsx")
  const { brandCampaignNavigation } = get("config/dashboard-navigation.ts")
  try {
    for (const view of brandCampaignNavigation) {
      const list = render(React.createElement(BrandCampaignsScreen, { data, initialTab: view.id }))
      assert.ok(list.includes(`?view=${view.id}"`), view.id)
      currentSearch = `view=${view.id}&tab=submissions`
      const nav = render(React.createElement(BrandSectionNav, {
        section: "campaigns", layout: "side", pathname: "/brand/campaigns/daily-serum", preview: false,
      }))
      assert.ok(nav.includes(`aria-current="location"`))
      assert.match(nav, new RegExp(`<a[^>]*aria-current="location"[^>]*href="/brand/campaigns\\?tab=${view.id}"`))
    }
    const campaign = data.campaigns.find(item => item.status === "draft")
    const draft = brandCampaignNavigation.find(view => view.id === "draft")
    const workspace = render(React.createElement(BrandWorkspaceScreen, { data, campaign, campaignView: draft }))
    assert.ok(workspace.includes("/edit?view=draft"))
    assert.ok(workspace.includes("Draft · Campaign workspace"))
  } finally {
    currentSearch = ""
  }
})

test("creator ordering supports both follower directions and ascending paise without mutating input", () => {
  const { creatorFilterDefaults, creatorSortOptions } = get("features/brand/constants.ts")
  const original = data.creators.map((item) => item.id)
  for (const option of creatorSortOptions) {
    const result = filterCreators(data.creators, creatorFilterDefaults, option.id)
    assert.equal(result.length, data.creators.length)
    const field = option.id === "price-asc" ? "starting_price_paise" : "instagram_followers"
    for (let i = 1; i < result.length; i++) {
      assert.ok(option.id === "followers-desc" ? result[i - 1][field] >= result[i][field] : result[i - 1][field] <= result[i][field])
    }
    const filtered = filterCreators(data.creators, { ...creatorFilterDefaults, followersMin: "10000", priceMax: "2500" }, option.id)
    assert.ok(filtered.every((item) => item.instagram_followers >= 10000 && item.starting_price_paise <= 250000))
  }
  assert.deepEqual(data.creators.map((item) => item.id), original)
})

test("creator discovery begins with all compact cards and separate closed filter/sort popovers", () => {
  const { BrandExploreScreen } = get("features/brand/components/explore-screen.tsx")
  const html = render(React.createElement(BrandExploreScreen, { data }))
  assert.ok(html.includes("xl:grid-cols-4"))
  assert.equal((html.match(/ creator" class="flex min-w-0 flex-col gap-2 p-3/g) || []).length, 15)
  assert.equal((html.match(/popover="auto"/g) || []).length, 2)
  assert.ok(html.includes('aria-label="Filter creators" aria-expanded="false"'))
  assert.ok(html.includes('aria-label="Sort creators" aria-expanded="false"'))
  const { CreatorFilters } = get("features/brand/components/creator-filters.tsx")
  const { creatorFilterDefaults } = get("features/brand/constants.ts")
  const fields = render(React.createElement(CreatorFilters, { values: creatorFilterDefaults, onChange() {} }))
  assert.ok(!fields.includes(">Sort<"))
  for (const label of ["Minimum followers", "Maximum followers", "Niche", "Language", "State", "City", "Minimum starting price", "Maximum starting price", "Maximum turnaround"])
    assert.ok(fields.includes(label), label)
})

const { initialCreatorLists, validateCreatorList, setCreatorListMemberships, applyCreatorList } = get("features/brand/creator-lists.ts")
const { createCreatorListStore } = get("features/brand/creator-list-store.ts")
test("creator plans validate budgets and names and preserve fixed campaign rules", () => {
  const lists = initialCreatorLists(["one", "one"])
  assert.equal(lists[0].creatorIds.length, 1)
  const draft = { name: " Winter launch ", details: "Test brief", budgetRupees: "15000", launchMonth: "2027-02" }
  const result = validateCreatorList(draft, lists)
  assert.equal(result.fields.budgetPaise, 1500000)
  assert.equal(result.fields.name, "Winter launch")
  assert.ok(validateCreatorList({ ...draft, name: "GENERAL SHORTLIST" }, lists).error)
  for (const budgetRupees of ["-1", "abc", "999999999999999999999"]) assert.ok(validateCreatorList({ ...draft, budgetRupees }, lists).error)
  assert.ok(validateCreatorList({ ...draft, launchMonth: "2027-13" }, lists).error)
  const plan = { ...lists[0], ...result.fields }
  const values = campaignFormValues(data.now)
  const applied = applyCreatorList(values, plan, 3)
  assert.equal(applied.title, "Winter launch")
  assert.equal(applied.spots_total, 3)
  assert.equal(applied.pay_per_creator_rupees, values.pay_per_creator_rupees)
  assert.deepEqual(applied.required_niches, values.required_niches)
  assert.equal(applied.apply_deadline, values.apply_deadline)
})
test("creator membership supports several lists without changing archived plans", () => {
  const first = initialCreatorLists(["one"])[0]
  const lists = [first, { ...first, id: "second", creatorIds: [] }, { ...first, id: "archived", archivedAt: data.now }]
  const both = setCreatorListMemberships(lists, "two", ["shortlist", "second"], data.now)
  assert.deepEqual(both[0].creatorIds, ["one", "two"])
  assert.deepEqual(both[1].creatorIds, ["two"])
  assert.equal(both[2], lists[2])
  const removed = setCreatorListMemberships(both, "two", ["second"], data.now)
  assert.deepEqual(removed[0].creatorIds, ["one"])
  assert.deepEqual(removed[1].creatorIds, ["two"])
})
test("browser creator plans persist, isolate accounts, and survive unavailable storage", () => {
  const oldWindow = globalThis.window
  const records = new Map()
  let blocked = false
  globalThis.window = { localStorage: {
    getItem: (key) => records.get(key) ?? null,
    setItem: (key, value) => { if (blocked) throw new Error("quota"); records.set(key, value) },
  }, addEventListener() {}, removeEventListener() {} }
  try {
    const first = createCreatorListStore("a", ["one"])
    assert.equal(first.getServerSnapshot().ready, false)
    assert.equal(first.getSnapshot().ready, true)
    first.update((lists) => [...lists, { ...lists[0], id: "plan", name: "Plan" }])
    assert.equal(createCreatorListStore("a", []).getSnapshot().lists.length, 2)
    assert.equal(createCreatorListStore("b", []).getSnapshot().lists.length, 1)
    first.removeList("plan")
    first.removeList("plan") // repeated confirmation must not affect another list
    assert.deepEqual(createCreatorListStore("a", []).getSnapshot().lists.map((list) => list.id), ["shortlist"])
    assert.equal(createCreatorListStore("b", []).getSnapshot().lists.length, 1)
    const deleting = createCreatorListStore("delete-test", ["one"])
    deleting.removeList("shortlist")
    assert.deepEqual(createCreatorListStore("delete-test", ["one"]).getSnapshot().lists, [])
    blocked = true
    first.update((lists) => lists.map((list) => ({ ...list, name: "Temporary" })))
    assert.match(first.getSnapshot().error, /temporary/)
    assert.equal(first.getSnapshot().lists[0].name, "Temporary")
    records.set("creahive:brand-creator-lists:v1:bad", "invalid json")
    const bad = createCreatorListStore("bad", ["fallback"])
    assert.match(bad.getSnapshot().error, /temporary/)
    assert.deepEqual(bad.getSnapshot().lists[0].creatorIds, ["fallback"])
  } finally { if (oldWindow === undefined) delete globalThis.window; else globalThis.window = oldWindow }
})

test("Explore creators reuses the animated desktop and mobile submenu with direct view links", () => {
  const { BrandSectionNav } = get("components/layout/brand-section-nav.tsx")
  const { brandExploreNavigation } = get("config/dashboard-navigation.ts")
  assert.deepEqual(brandExploreNavigation.map((item) => item.label), ["All creators", "My lists"])
  currentSearch = "tab=shortlist"
  try {
    const html = render(React.createElement(BrandSectionNav, { section: "explore", layout: "side", pathname: "/brand/explore", preview: false }))
    assert.ok(html.includes('aria-expanded="true"'))
    assert.ok(html.includes('grid-template-rows:1fr'))
    assert.ok(html.includes('href="/brand/explore?tab=shortlist"'))
    assert.ok(html.includes('aria-current="page"'))
    assert.ok(html.includes("duration-200"))
    const mobile = render(React.createElement(BrandSectionNav, { section: "explore", layout: "bottom", pathname: "/brand", preview: true }))
    assert.ok(mobile.includes('popover="auto"'))
    assert.ok(mobile.includes('/preview/brand/explore?tab=all'))
    const { BrandExploreScreen } = get("features/brand/components/explore-screen.tsx")
    const lists = render(React.createElement(BrandExploreScreen, { data }))
    assert.ok(lists.includes("Loading saved lists"))
    assert.ok(!lists.includes('role="tablist"'))
    currentSearch = "tab=shortlist&list=shortlist"
    const selected = render(React.createElement(BrandExploreScreen, { data }))
    assert.ok(selected.includes("Remove from this list"))
    assert.ok(selected.includes("Use for campaign"))
    currentSearch = "tab=invalid"
    const all = render(React.createElement(BrandExploreScreen, { data }))
    assert.ok(all.includes("15 creators match"))
  } finally { currentSearch = "" }
})

test("batch list additions merge once, deduplicate and preserve other or archived lists", () => {
  const { addCreatorListMembers } = get("features/brand/creator-lists.ts")
  const first = initialCreatorLists(["existing"])[0]
  const second = { ...first, id: "other", creatorIds: ["separate"] }
  const archived = { ...first, id: "old", archivedAt: data.now }
  const lists = [first, second, archived]
  const added = addCreatorListMembers(lists, "shortlist", ["one", "two", "one", "existing"], data.now)
  assert.deepEqual(added[0].creatorIds, ["existing", "one", "two"])
  assert.equal(added[1], second)
  assert.equal(added[2], archived)
  assert.equal(addCreatorListMembers(added, "shortlist", ["one", "two"], data.now)[0], added[0])
  assert.equal(addCreatorListMembers(lists, "old", ["one"], data.now)[2], archived)
  assert.deepEqual(addCreatorListMembers(lists, "missing", ["one"], data.now), lists)
})

test("batch member removal affects only the target active list and remains idempotent", () => {
  const { removeCreatorListMembers } = get("features/brand/creator-lists.ts")
  const first = initialCreatorLists(["one", "two", "keep"])[0]
  const other = { ...first, id: "other" }
  const archived = { ...first, id: "old", archivedAt: data.now }
  const original = [first, other, archived]
  const removed = removeCreatorListMembers(original, "shortlist", ["one", "two", "one", "missing"], data.now)
  assert.deepEqual(removed[0].creatorIds, ["keep"])
  assert.deepEqual(first.creatorIds, ["one", "two", "keep"])
  assert.equal(removed[1], other)
  assert.equal(removed[2], archived)
  assert.equal(removeCreatorListMembers(removed, "shortlist", ["one", "two"], data.now)[0], removed[0])
  assert.deepEqual(removeCreatorListMembers(removed, "shortlist", ["keep"], data.now)[0].creatorIds, [])
  assert.equal(removeCreatorListMembers(original, "old", ["one"], data.now)[2], archived)
})

test("brand inbox creates one group per launched campaign with accepted creators and keeps private threads", () => {
  const { buildBrandInbox } = get("features/brand/inbox.ts")
  const { campaignSpotStatuses } = get("features/campaigns/campaign-status.ts")
  const inbox = buildBrandInbox(data)
  const groups = inbox.filter((item) => item.kind === "group")
  assert.equal(groups.length, data.campaigns.filter((item) => item.funded_at).length)
  assert.equal(inbox.filter((item) => item.kind === "private").length, data.conversations.length)
  for (const group of groups) {
    const accepted = data.memberships.filter((item) => item.campaignId === group.campaignId && campaignSpotStatuses.includes(item.status))
    assert.deepEqual(group.members.map((item) => item.id).sort(), [data.brand.user_id, ...accepted.map((item) => item.creatorId)].sort())
    assert.ok(group.messages.every((item) => item.sender?.name && item.when))
    assert.ok(buildBrandInbox(data, group.campaignId).every((item) => item.campaignId === group.campaignId))
  }
  assert.deepEqual(buildBrandInbox({ ...data, campaigns: [], conversations: [], groupConversations: [] }), [])
})

test("inbox search, kind, unread, starred filters and ordering preserve the source", () => {
  const { buildBrandInbox, filterBrandInbox } = get("features/brand/inbox.ts")
  const inbox = buildBrandInbox(data)
  const original = inbox.map((item) => item.id)
  const group = inbox.find((item) => item.kind === "group")
  assert.ok(filterBrandInbox(inbox, "", "groups", "newest", [], []).every((item) => item.kind === "group"))
  assert.ok(filterBrandInbox(inbox, "", "private", "newest", [], []).every((item) => item.kind === "private"))
  assert.deepEqual(filterBrandInbox(inbox, "", "starred", "newest", [group.id], []).map((item) => item.id), [group.id])
  assert.ok(filterBrandInbox(inbox, "", "unread", "newest", [], [group.id]).every((item) => item.id !== group.id && item.unread > 0))
  assert.ok(filterBrandInbox(inbox, group.title, "all", "newest", [], []).some((item) => item.id === group.id))
  assert.equal(filterBrandInbox(inbox, "no-such-person-xyz", "all", "newest", [], []).length, 0)
  const ascending = filterBrandInbox(inbox, "", "all", "oldest", [], [])
  assert.ok(ascending.every((item, index) => !index || Date.parse(item.updatedAt) >= Date.parse(ascending[index - 1].updatedAt)))
  assert.deepEqual(inbox.map((item) => item.id), original)
})

test("live chat validates message and attachment boundaries and safe links", () => {
  const { sendInput, fileInput, safeMessageLink } = get("features/chat/schemas.ts")
  const id = "a72bb176-0f95-40d8-8258-c051fc828982"
  assert.equal(sendInput.safeParse({ id, conversationId: id, body: "", uploadIds: [] }).success, false)
  assert.equal(sendInput.safeParse({ id, conversationId: id, body: "", uploadIds: [id] }).success, true)
  assert.equal(sendInput.safeParse({ id, conversationId: id, body: "Hello", uploadIds: [id, id] }).success, false)
  assert.equal(fileInput.safeParse({ conversationId: id, name: "a.svg", mime: "image/svg+xml", bytes: 20 }).success, false)
  assert.equal(fileInput.safeParse({ conversationId: id, name: "a.pdf", mime: "application/pdf", bytes: 11 * 1024 * 1024 }).success, false)
  assert.equal(safeMessageLink("javascript:alert(1)"), null)
  assert.equal(safeMessageLink("https://user:password@example.com"), null)
  assert.equal(safeMessageLink("https://example.com/brief"), "https://example.com/brief")
})

test("message acknowledgements and realtime events deduplicate without losing files", () => {
  const { mergeMessages } = get("features/chat/message-state.ts")
  const base = { id: "same", conversationId: "thread", senderId: "me", body: "Hello", seq: 0, at: "2026-12-14T00:00:00Z", files: [{ id: "file", name: "brief.pdf" }], reactions: [] }
  const pending = { ...base, state: "sending" }
  const confirmed = { ...base, seq: 10, hydrated: true }
  let result = mergeMessages([pending], [confirmed])
  result = mergeMessages(result, [{ ...base, seq: 10, files: [] }])
  result = mergeMessages(result, [{ ...pending, state: "failed" }])
  assert.equal(result.length, 1)
  assert.equal(result[0].seq, 10)
  assert.equal(result[0].state, undefined)
  assert.equal(result[0].files.length, 1)
  const audio = { ...confirmed, files: [{ id: "audio", url: "first-signed-url", expiresAt: 999_999 }] }
  const renewed = { ...confirmed, files: [{ id: "audio", url: "second-signed-url", expiresAt: 1_999_999 }] }
  assert.equal(mergeMessages([audio], [renewed], 0)[0].files[0].url, "first-signed-url")
  assert.equal(mergeMessages([audio], [renewed], 999_999)[0].files[0].url, "second-signed-url")
  const clockBehind = { ...pending, id: "pending", at: "2020-01-01T00:00:00Z" }
  assert.equal(mergeMessages([confirmed], [clockBehind]).at(-1).id, "pending")
})

test("unread counts only new incoming messages, excluding own sends, duplicates and read history", () => {
  const { applyIncoming } = get("features/chat/message-state.ts")
  const thread = { id: "thread", latestSeq: 10, lastReadSeq: 10, unread: 0 }
  const message = { conversationId: "thread", senderId: "me", seq: 11, body: "Hello", at: "2026-12-14T00:00:00Z" }
  assert.equal(applyIncoming([thread], message, "me")[0].unread, 0)
  const incoming = { ...message, senderId: "other" }
  const unread = applyIncoming([thread], incoming, "me")
  assert.equal(unread[0].unread, 1)
  assert.equal(applyIncoming(unread, incoming, "me")[0].unread, 1)
  assert.equal(applyIncoming([thread], { ...incoming, seq: 9 }, "me")[0].unread, 0)
  assert.equal(thread.unread, 0)
})

test("attachment byte checks reject SVG/HTML and strip image metadata without modifying input", () => {
  const { validFileBytes, stripImageMetadata, safeFileName, canonicalFileName } = get("features/chat/files.ts")
  assert.equal(validFileBytes(new TextEncoder().encode("<svg onload='evil()'/>"), "image/png"), false)
  assert.equal(validFileBytes(new TextEncoder().encode("%PDF-1.7\n"), "application/pdf"), true)
  assert.equal(validFileBytes(new Uint8Array([0, 1, 2]), "text/plain"), false)
  const jpeg = new Uint8Array([255,216,255,225,0,8,69,120,105,102,0,0,255,218,0,2,1,2,255,217])
  const copy = jpeg.slice()
  const cleaned = stripImageMetadata(jpeg, "image/jpeg")
  assert.equal(new TextDecoder().decode(cleaned).includes("Exif"), false)
  assert.deepEqual(jpeg, copy)
  assert.throws(() => stripImageMetadata(new Uint8Array([255,216,255,225,255,255]), "image/jpeg"))
  assert.equal(canonicalFileName("image.html", "image/jpeg"), "image.jpg")
  assert.equal(safeFileName("../../photo\u202e.svg").includes("/"), false)
})

test("contact filter permits ordinary timelines and links while blocking contact handoff", () => {
  const { messagePolicyError } = get("features/chat/contact-filter.ts")
  assert.equal(messagePolicyError("3 videos in 5 days, brief https://example.com/brief"), null)
  assert.ok(messagePolicyError("Contact me at test@example.com"))
  assert.ok(messagePolicyError("Call me on +91 98765 43210"))
})

test("IST message labels use consistent day-period casing for server/browser hydration", () => {
  const { formatKolkataTime } = get("lib/format.ts")
  assert.equal(formatKolkataTime("2026-12-14T00:00:00Z"), "5:30 AM")
  assert.equal(formatKolkataTime("2026-12-14T18:30:00Z"), "12:00 AM")
})

// Chat transport must not queue sends behind slow inbox requests.
test("chat HTTP transport starts sends independently of pending refreshes", async () => {
  const { requestChat } = get("features/chat/client.ts")
  let release, calls = []
  const fetcher = (url) => { calls.push(url); return url.endsWith("refreshChatInbox") ? new Promise(resolve => { release = resolve }) : Promise.resolve(Response.json({ ok: true, data: { id: "sent" } })) }
  const refresh = requestChat("refreshChatInbox", {}, fetcher)
  const sent = await requestChat("sendMessage", {}, fetcher)
  assert.equal(calls.length, 2); assert.equal(sent.data.id, "sent")
  release(Response.json({ ok: true, data: {} })); await refresh
})
test("chat HTTP policy rejects foreign origins and non JSON requests", () => {
  const { chatRequestAllowed } = get("features/chat/http-policy.ts")
  const req = (origin, type = "application/json", site = "same-origin") => new Request("https://example.test/api/chat/sendMessage", { headers: { origin, "content-type": type, "sec-fetch-site": site } })
  assert.equal(chatRequestAllowed(req("https://example.test")), true)
  assert.equal(chatRequestAllowed(req("https://evil.test")), false)
  assert.equal(chatRequestAllowed(req("https://example.test", "text/plain")), false)
  assert.equal(chatRequestAllowed(req("https://example.test", "application/json", "cross-site")), false)
})
test("audio envelopes follow actual loudness and temporal pattern including silence", () => {
  const { audioEnvelope } = get("features/chat/waveform.ts")
  assert.deepEqual(audioEnvelope([new Float32Array(128)], 4), [0, 0, 0, 0])
  const quiet = new Float32Array(128).fill(.01), loud = new Float32Array(128).fill(.2)
  assert.ok(audioEnvelope([loud], 4)[0] > audioEnvelope([quiet], 4)[0])
  const forward = new Float32Array(128); forward.fill(.2, 64)
  const reverse = new Float32Array(128); reverse.fill(.2, 0, 64)
  assert.notDeepEqual(audioEnvelope([forward], 4), audioEnvelope([reverse], 4))
  assert.equal(audioEnvelope([forward], 4)[0], 0)
})
function fakeVoice({ mime = "audio/webm", bytes = [26, 69, 223, 163], stopFails = false, validateRecording } = {}) {
  const { VoiceCapture } = get("features/chat/voice-capture.ts")
  let now = 0, frame, snapshot, stopped = false, level = .1
  const track = { enabled: true, stop: () => { stopped = true } }
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] }
  const recorder = { state: "inactive", mimeType: mime, start(timeslice) { this.timeslice = timeslice; this.state = "recording" }, pause() { this.state = "paused" }, resume() { this.state = "recording" }, stop() { if (stopFails) throw new Error("Recorder failed"); this.state = "inactive"; queueMicrotask(() => { this.ondataavailable?.({ data: new Blob([new Uint8Array(bytes)]) }); this.onstop?.() }) } }
  const context = { state: "running", createAnalyser: () => ({ fftSize: 1024, getFloatTimeDomainData: pcm => pcm.fill(level) }), createMediaStreamSource: () => ({ connect() {} }), resume: async () => {}, suspend: async () => {}, close: async () => { context.state = "closed" } }
  const capture = new VoiceCapture(value => { snapshot = value }, { getStream: async () => stream, createRecorder: () => recorder, createContext: () => context, validateRecording, now: () => now, frame: callback => { frame = callback; return 1 }, cancelFrame: () => { frame = undefined } })
  return { capture, track, recorder, snapshot: () => snapshot, stopped: () => stopped, step(ms, amplitude = level) { now += ms; level = amplitude; frame?.() } }
}
test("voice pause excludes elapsed time; resume, send and cancel release microphone", async () => {
  const voice = fakeVoice(); await voice.capture.start()
  voice.step(1000, .01); const quiet = voice.snapshot().samples.at(-1)
  voice.capture.pause(); voice.step(5000)
  assert.equal(voice.snapshot().elapsed, 1); assert.equal(voice.track.enabled, false)
  await voice.capture.resume(); voice.step(1000, .2)
  assert.ok(voice.snapshot().samples.at(-1) > quiet)
  const file = await voice.capture.finish()
  assert.equal(voice.snapshot().elapsed, 2); assert.equal(file.type, "audio/webm"); assert.ok(file.size > 0); assert.equal(voice.stopped(), true)
  const cancelled = fakeVoice(); await cancelled.capture.start(); cancelled.capture.cancel()
  assert.equal(cancelled.stopped(), true); assert.equal(cancelled.snapshot().phase, "idle")
  await assert.rejects(cancelled.capture.finish())
})
test("voice recording pauses at its duration limit", async () => {
  const voice = fakeVoice(); await voice.capture.start(); voice.step(121000)
  assert.equal(voice.snapshot().phase, "paused"); assert.equal(voice.snapshot().elapsed, 120)
  await voice.capture.resume(); assert.equal(voice.snapshot().phase, "paused"); voice.capture.cancel()
})
test("voice worklet flushes a short paused recording as playable PCM", async () => {
  const { encodeVoiceWav } = get("features/chat/voice-wav.ts")
  const { validFileBytes, canInlineAudio } = get("features/chat/files.ts")
  let Processor, recorded
  runInNewContext(fs.readFileSync(path.join(root, "public/chat-voice-recorder.js"), "utf8"), {
    sampleRate: 48000, Float32Array,
    AudioWorkletProcessor: class { port = { postMessage: samples => { recorded = samples } } },
    registerProcessor: (_name, implementation) => { Processor = implementation },
  })
  const processor = new Processor({ processorOptions: { maxSeconds: 120 } })
  const block = level => [[new Float32Array(128).fill(level)]]
  processor.port.onmessage({ data: "recording" })
  processor.process(block(.25))
  processor.port.onmessage({ data: "paused" })
  processor.process(block(1))
  processor.port.onmessage({ data: "recording" })
  processor.process(block(-.25))
  processor.port.onmessage({ data: "paused" })
  processor.port.onmessage({ data: "stopping" })
  assert.equal(recorded[0].length, 256)

  const wav = encodeVoiceWav(recorded, 48000)
  const bytes = await wav.arrayBuffer()
  const header = new DataView(bytes)
  assert.equal(validFileBytes(new Uint8Array(bytes), "audio/wav"), true)
  assert.equal(canInlineAudio([wav]), true)
  assert.equal(header.getUint32(24, true), 16000)
  assert.equal(header.getUint32(40, true), 85 * 2)
  assert.ok(header.getInt16(44, true) > 0)
  assert.ok(header.getInt16(bytes.byteLength - 2, true) < 0)
})
test("a maximum-length voice note fits the fast upload and keeps its duration", async () => {
  const { encodeVoiceWav } = get("features/chat/voice-wav.ts")
  const { canInlineAudio } = get("features/chat/files.ts")
  const wav = encodeVoiceWav([new Float32Array(48000 * 120)], 48000)
  const header = new DataView(await wav.slice(0, 44).arrayBuffer())
  assert.ok(canInlineAudio([wav]))
  assert.equal(header.getUint32(40, true) / header.getUint32(28, true), 120)
})
test("dashboard presence tracks private memberships across conversation changes", () => {
  const { manageChatPresence } = get("features/chat/chat-presence.ts")
  const channels = new Map(), updates = new Map()
  const db = {
    channel(topic, options) {
      assert.equal(options.config.private, true)
      assert.equal(options.config.presence.key, "viewer")
      const channel = {
        topic, on(_event, _filter, sync) { this.sync = sync; return this },
        subscribe(status) { this.status = status; return this },
        track(payload) { this.tracked = payload },
        presenceState() { return this.peers },
      }
      channels.set(topic, channel)
      return channel
    },
    async removeChannel(channel) { channels.delete(channel.topic) },
  }
  const presence = manageChatPresence(db, "viewer", (id, users) => updates.set(id, users))
  presence.sync(["first", "second"])
  const first = channels.get("chat-presence:first")
  first.status("SUBSCRIBED")
  assert.deepEqual(first.tracked, { active: true })
  first.peers = { viewer: [], creator: [] }
  first.sync()
  assert.deepEqual(updates.get("first"), ["viewer", "creator"])
  first.peers = { viewer: [] }
  first.sync()
  assert.deepEqual(updates.get("first"), ["viewer"])
  presence.sync(["second"])
  assert.equal(channels.has(first.topic), false)
  assert.equal(updates.get("first"), null)
  first.sync()
  assert.equal(updates.get("first"), null)
  presence.close()
  assert.equal(channels.size, 0)
})
test("audio attachment renders playback without a download card", () => {
  const { MessageFiles } = get("features/chat/components/message-content.tsx")
  const html = renderToStaticMarkup(React.createElement(MessageFiles, { files: [{ id: "a", kind: "audio", name: "Voice message.webm", mime: "audio/webm", bytes: 50, url: "blob:local" }] }))
  assert.match(html, /Play voice note/); assert.doesNotMatch(html, /Download|chat-file"/)
})
test("cancelling while microphone permission is pending stops the eventual stream", async () => {
  const { VoiceCapture } = get("features/chat/voice-capture.ts")
  let resolveStream, stopped = false, created = false
  const context = { state: "running", close: async () => { context.state = "closed" } }
  const capture = new VoiceCapture(() => {}, { getStream: () => new Promise(resolve => { resolveStream = resolve }), createContext: () => context, createRecorder: () => { created = true; throw new Error("Must not record") }, now: () => 0, frame: () => 1, cancelFrame() {} })
  const starting = capture.start(); capture.cancel()
  resolveStream({ getTracks: () => [{ stop: () => { stopped = true } }] }); await starting
  assert.equal(stopped, true); assert.equal(created, false); assert.equal(context.state, "closed")
})
test("history reads replay after overlapping realtime events so attachments do not stay missing", async () => {
  const { CoalescedRequests } = get("features/chat/coalesced-requests.ts")
  const requests = new CoalescedRequests()
  let finishFirst, calls = 0
  const work = async () => { calls++; if (calls === 1) await new Promise(resolve => { finishFirst = resolve }) }
  const first = requests.run("thread:latest", work)
  await Promise.resolve()
  const second = requests.run("thread:latest", work), third = requests.run("thread:latest", work)
  assert.equal(calls, 1); finishFirst(); await Promise.all([first, second, third]); assert.equal(calls, 2)
  await requests.run("thread:latest", work); assert.equal(calls, 3)
})
test("history coalescing keeps conversations independent and recovers after failure", async () => {
  const { CoalescedRequests } = get("features/chat/coalesced-requests.ts")
  const requests = new CoalescedRequests(); let release, other = false
  const held = requests.run("a", () => new Promise(resolve => { release = resolve }))
  await requests.run("b", async () => { other = true }); assert.equal(other, true); release(); await held
  await assert.rejects(requests.run("a", async () => { throw new Error("Offline") }))
  await requests.run("a", async () => {})
})
test("chat origin uses browser-facing Host while rejecting foreign origins and protocol changes", () => {
  const { chatRequestAllowed } = get("features/chat/http-policy.ts")
  const make = (origin, host, type = "application/json", site = "same-origin") => new Request("http://localhost:3001/api/chat/sendMessage", { headers: { Origin: origin, Host: host, "Content-Type": type, "Sec-Fetch-Site": site } })
  assert.equal(chatRequestAllowed(make("http://127.0.0.1:3001", "127.0.0.1:3001")), true)
  assert.equal(chatRequestAllowed(make("http://evil.test", "127.0.0.1:3001")), false)
  assert.equal(chatRequestAllowed(make("https://127.0.0.1:3001", "127.0.0.1:3001")), false)
  assert.equal(chatRequestAllowed(make("http://127.0.0.1:3001", "127.0.0.1:3001", "application/json", "cross-site")), false)
  assert.equal(chatRequestAllowed(make("http://127.0.0.1:3001", "127.0.0.1:3001", "multipart/form-data; boundary=x"), "multipart/form-data"), true)
})
test("bounded request reader cancels oversized chunked bodies", async () => {
  const { limitedBody } = get("features/chat/limited-body.ts")
  let cancelled = false
  const tooLarge = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(4)); controller.enqueue(new Uint8Array(8)) }, cancel() { cancelled = true } })
  assert.equal(await limitedBody(tooLarge, 10), null); assert.equal(cancelled, true)
  assert.deepEqual(await limitedBody(new Response(new Uint8Array([1,2,3])).body, 3), new Uint8Array([1,2,3]))
})
test("only small audio uses inline sending; documents, images and large audio keep direct upload", () => {
  const { canInlineAudio } = get("features/chat/files.ts")
  const { CHAT_INLINE_MAX } = get("features/chat/constants.ts")
  assert.equal(canInlineAudio([{type:"audio/webm",size:1000}]), true)
  assert.equal(canInlineAudio([{type:"audio/webm",size:CHAT_INLINE_MAX+1}]), false)
  assert.equal(canInlineAudio([{type:"image/jpeg",size:1000}]), false)
  assert.equal(canInlineAudio([{type:"application/pdf",size:1000}]), false)
  assert.equal(canInlineAudio([]), false)
})
test("inline voice transport sends one multipart request with no duplicated auth requests", async () => {
  const { sendDraft } = get("features/chat/client.ts")
  let calls = 0
  const result = await sendDraft({ id:"id",conversationId:"thread",body:"QA" }, [new File(["audio"], "voice.webm", {type:"audio/webm"})], async (url, init) => {
    calls++; assert.equal(url,"/api/chat/send-draft"); assert.equal(init.method,"POST"); assert.equal(init.credentials,"same-origin"); assert.equal(init.body.get("body"),"QA"); assert.equal(init.body.getAll("files").length,1)
    return Response.json({ok:true,data:{id:"id"}})
  })
  assert.equal(calls,1); assert.equal(result.ok,true)
})
test("local voice playback identity survives upload acknowledgement and signed URL hydration", () => {
  const { mergeMessages } = get("features/chat/message-state.ts")
  const local = {id:"message",conversationId:"thread",senderId:"sender",body:"",seq:0,at:"2026-12-14T06:00:00Z",files:[{id:"local-file",name:"Voice message.webm",mime:"audio/webm",kind:"audio",bytes:100,url:"blob:own-recording"}],reactions:[],state:"sending"}
  const stored = {...local,seq:1,state:undefined,hydrated:true,files:[{...local.files[0],id:"stored-file",url:"https://storage.test/signed",expiresAt:Date.now()+900000}]}
  const merged = mergeMessages([local],[stored])[0]
  assert.equal(merged.files[0].id,"stored-file"); assert.equal(merged.files[0].clientKey,"local-file"); assert.equal(merged.files[0].url,"blob:own-recording")
  const refreshed = mergeMessages([merged],[stored])[0]
  assert.equal(refreshed.files[0].clientKey,"local-file"); assert.equal(refreshed.files[0].url,"blob:own-recording")
})
function inlineServiceFixture({ denyMember = false, failConfirmation = false, failUpload = false } = {}) {
  const viewer = "11111111-1111-4111-8111-111111111111", thread = "22222222-2222-4222-8222-222222222222", id = "33333333-3333-4333-8333-333333333333"
  const uploads = new Map(), stats = { writes:0, uploads:0, removals:0, rates:0, sends:0, inbox:[], reopened:[] }
  let stored, confirmationFails = failConfirmation
  const db = { from() { return { select() { return this }, eq() { return this }, async maybeSingle() { return {data:stored??null,error:null} }, async single() { return confirmationFails ? {data:null,error:{message:"Interrupted"}} : {data:stored,error:null} } } } }
  const admin = {
    async rpc(name, input) {
      if (name === "chat_start_private") return {data:thread,error:null}
      if (name === "chat_update_inbox") { stats.inbox.push(input); return {data:null,error:null} }
      if (name === "chat_check_rate") { stats.rates++; return {data:null,error:null} }
      stats.sends++; stored = {id:input.client_id,conversation_id:input.thread,sender_id:input.actor,body:input.content,seq:1,created_at:"2026-12-14T06:00:00Z"}
      input.uploads.forEach(id => { const row=uploads.get(id); row.status="attached"; row.message_id=stored.id }); return {data:stored.id,error:null}
    },
    from(table) {
      if (table === "chat_preferences") return {
        update(values) { this.values = values; this.filters = []; return this },
        eq(key, value) { this.filters.push([key, value]); return this },
        then(resolve) { stats.reopened.push({ values: this.values, filters: this.filters }); resolve({ error: null }) },
      }
      return {
      async insert(row) { stats.writes++; uploads.set(row.id,{...row,message_id:null}); return {error:null} },
      update(values) { const criteria = []; const builder = { eq(key,value) {criteria.push(row=>row[key]===value);return this}, in(key,values) {criteria.push(row=>values.includes(row[key]));return this}, is(key,value) {criteria.push(row=>row[key]===value);return this}, select() {return this}, async maybeSingle() { const row=[...uploads.values()].find(row=>criteria.every(test=>test(row))); if(!row)return {data:null,error:null};Object.assign(row,values);return {data:{id:row.id},error:null} }, async single() { return this.maybeSingle() } }; return builder },
    } },
    storage:{from(){return {async upload(){stats.uploads++;return {error:failUpload ? {message:"Upload rejected"} : null}},async remove(){stats.removals++;return {error:null}}}}},
  }
  const original = Module._load, filename = requireModule.resolve(path.join(root,"features/chat/service.ts"))
  delete requireModule.cache[filename]
  Module._load = function(name,...args) {
    if(name==="server-only")return {}
    if(name==="@/server/admin-client")return {createAdminSupabase:()=>admin}
    if(name==="@/server/chat-auth")return {requireChatRequestBudget:async()=>{}, requireChatMember:async()=>{if(denyMember)throw new Error("Forbidden")}}
    return original.call(this,name,...args)
  }
  let service
  try {service=get("features/chat/service.ts")} finally {Module._load=original;delete requireModule.cache[filename]}
  const bytes=new Uint8Array(44);bytes.set(new TextEncoder().encode("RIFF"));bytes.set(new TextEncoder().encode("WAVE"),8)
  return {service,context:{db,userId:viewer,role:"creator"},input:{id,conversationId:thread,body:"QA",files:[new File([bytes],"voice.wav",{type:"audio/wav"})]},stats,uploads,allowConfirmation(){confirmationFails=false}}
}
test("starting a private conversation restores only the brand inbox and preserves its history cutoff", async () => {
  const { service, context, input, stats } = inlineServiceFixture()
  const id = await service.chatWrite({ ...context, role: "brand" }, "private", { creatorId: input.id })
  assert.equal(id, input.conversationId)
  assert.deepEqual(stats.reopened, [{
    values: { deleted: false },
    filters: [["conversation_id", id], ["user_id", context.userId], ["deleted", true]],
  }])
  await assert.rejects(service.chatWrite(context, "private", { creatorId: input.id }))
  assert.equal(stats.reopened.length, 1)
})
test("inline audio validates, commits once and retries without uploading again", async () => {
  const fixture=inlineServiceFixture()
  const first=await fixture.service.sendInlineDraft(fixture.context,fixture.input)
  const second=await fixture.service.sendInlineDraft(fixture.context,fixture.input)
  assert.equal(first.id,second.id);assert.equal(fixture.stats.uploads,1);assert.equal(fixture.stats.sends,1);assert.equal(fixture.stats.rates,1)
})
test("inline audio rejects non-members and spoofed file bytes before writing", async () => {
  const forbidden=inlineServiceFixture({denyMember:true})
  await assert.rejects(forbidden.service.sendInlineDraft(forbidden.context,forbidden.input));assert.equal(forbidden.stats.writes,0)
  const spoofed=inlineServiceFixture();spoofed.input.files=[new File(["HTML disguised as audio"],"voice.wav",{type:"audio/wav"})]
  await assert.rejects(spoofed.service.sendInlineDraft(spoofed.context,spoofed.input));assert.equal(spoofed.stats.writes,0);assert.equal(spoofed.stats.uploads,0)
})
test("a failed inline voice upload is rejected before a message is committed", async () => {
  const fixture = inlineServiceFixture({ failUpload: true })
  await assert.rejects(fixture.service.sendInlineDraft(fixture.context, fixture.input), /Attachment upload failed/)
  assert.equal(fixture.stats.sends, 0)
  assert.equal(fixture.stats.removals, 1)
  assert.ok([...fixture.uploads.values()].every(row => row.status === "rejected"))
})
test("confirmation failure never deletes an already committed voice note", async () => {
  const fixture=inlineServiceFixture({failConfirmation:true})
  await assert.rejects(fixture.service.sendInlineDraft(fixture.context,fixture.input));assert.equal(fixture.stats.removals,0)
  assert.ok([...fixture.uploads.values()].every(row=>row.status==="attached"))
  fixture.allowConfirmation();await fixture.service.sendInlineDraft(fixture.context,fixture.input);assert.equal(fixture.stats.uploads,1)
})
test("personal inbox previews clear or delete only the selected conversation", () => {
  const { inboxPreferencePatch, presentInboxConversation } = get("features/chat/inbox-preferences.ts")
  const { buildBrandInbox } = get("features/brand/inbox.ts")
  const items = buildBrandInbox(data), original = structuredClone(items)
  const target = items[0], clear = inboxPreferencePatch(target,"clear")
  const shown = items.map(item=>presentInboxConversation(item,item.id===target.id?clear:{}))
  assert.equal(shown[0].messages.length,0);assert.equal(shown[0].preview,"No messages yet")
  assert.deepEqual(shown[1].messages,original[1].messages);assert.deepEqual(items,original)
  assert.equal(inboxPreferencePatch(target,"delete").deleted,true)
  assert.equal(inboxPreferencePatch(target,"mark_unread").manualUnread,true)
  assert.equal(inboxPreferencePatch(target,"mark_read").manualUnread,false)
  assert.equal(inboxPreferencePatch(target,"block").blocked,true)
  assert.equal(inboxPreferencePatch(target,"unblock").blocked,false)
})
test("archived chats are separated, pinned chats sort first, and unpin preserves source", () => {
  const { buildBrandInbox, filterBrandInbox } = get("features/brand/inbox.ts")
  const items = buildBrandInbox(data).map((item,index)=>({...item,archived:index===0,pinned:index===2}))
  assert.equal(filterBrandInbox(items,"","all","newest",[],[])[0].id,items[2].id)
  assert.deepEqual(filterBrandInbox(items,"","archived","newest",[],[]).map(item=>item.id),[items[0].id])
  assert.ok(filterBrandInbox(items,"","all","newest",[],[]).every(item=>!item.archived))
})
test("blank composer send is disabled without warning markup", () => {
  const { MessageComposer } = get("features/chat/components/message-composer.tsx")
  const html = renderToStaticMarkup(React.createElement(MessageComposer,{onSend:async()=>null}))
  assert.match(html,/aria-label="Send message"[^>]*disabled=""/)
  assert.doesNotMatch(html,/Write a message or attach a file|text-red-/)
})
test("conversation menus share the frosted popover and expose private inbox controls", () => {
  const { ConversationMenu } = get("features/chat/components/conversation-menu.tsx")
  const { buildBrandInbox } = get("features/brand/inbox.ts")
  const item = buildBrandInbox(data).find(item=>item.kind==="private")
  const html=renderToStaticMarkup(React.createElement(ConversationMenu,{item,muted:false,onAction(){},onMute(){},onInfo(){}}))
  for(const label of ["Mark as unread","Archive","Pin","Block contact","Mute","Contact info","Clear chat","Delete chat"]) assert.ok(html.includes(label),label)
  assert.match(html,/dashboard-overlay/);assert.match(html,/role="menu"/)
})
test("inbox controls validate canonical commands and never accept a browser actor", async () => {
  const { inboxActionInput }=get("features/chat/schemas.ts")
  const fixture=inlineServiceFixture()
  assert.equal(inboxActionInput.safeParse({conversationId:fixture.input.conversationId,action:"pin"}).success,true)
  assert.equal(inboxActionInput.safeParse({conversationId:fixture.input.conversationId,action:"pin",actor:"someone-else"}).success,false)
  assert.equal(inboxActionInput.safeParse({conversationId:fixture.input.conversationId,action:"remove_everyone"}).success,false)
  await fixture.service.updateChatInbox(fixture.context,fixture.input.conversationId,"pin")
  assert.equal(fixture.stats.inbox[0].actor,fixture.context.userId)
  const outsider=inlineServiceFixture({denyMember:true})
  await assert.rejects(outsider.service.updateChatInbox(outsider.context,outsider.input.conversationId,"clear"))
  assert.equal(outsider.stats.inbox.length,0)
})
test("inbox header replaces back/status text with the current user's connection avatar", () => {
  const { InboxScreen }=get("features/chat/components/inbox-screen.tsx")
  const { buildBrandInbox }=get("features/brand/inbox.ts")
  const html=renderToStaticMarkup(React.createElement(InboxScreen,{initial:buildBrandInbox(data),people:[],viewer:{id:"viewer",name:"Test Brand",role:"brand"},now:data.now,homeHref:"/brand",campaignHref:()=>"/brand/campaigns",runtime:{connected:false,error:"",viewerRole:"brand",starred:[],muted:[],threadProps:()=>({}),open(){},startPrivate:async()=>null,preference(){},refresh(){}}}))
  assert.match(html,/Your account: Test Brand. Messaging disconnected/);assert.match(html,/is-disconnected/)
  assert.doesNotMatch(html,/Back to dashboard|Connected · messages update live|Connecting… messages/)
})

test("recorded audio with missing or generic MIME metadata can be sent without a caption", async () => {
  const { inlineDraftInput } = get("features/chat/schemas.ts")
  const { sendDraft } = get("features/chat/client.ts")
  const id = "11111111-1111-4111-8111-111111111111"
  const conversationId = "22222222-2222-4222-8222-222222222222"
  const cases = [
    { mime: "", bytes: [26, 69, 223, 163], expected: "audio/webm" },
    { mime: "video/mp4", bytes: [0, 0, 0, 20, 102, 116, 121, 112], expected: "audio/mp4" },
  ]
  for (const fixture of cases) {
    const server = inlineServiceFixture()
    const voice = fakeVoice(fixture)
    await voice.capture.start()
    assert.equal(voice.recorder.timeslice, undefined)
    voice.capture.pause()
    const file = await voice.capture.finish()
    const result = await sendDraft({ id, conversationId, body: "" }, [file], async (_url, init) => {
      const form = await new Response(init.body).formData()
      const parsed = inlineDraftInput.parse({ id: form.get("id"), conversationId: form.get("conversationId"), body: form.get("body"), files: form.getAll("files") })
      assert.equal(parsed.files[0].type, fixture.expected)
      assert.deepEqual(new Uint8Array(await parsed.files[0].arrayBuffer()), new Uint8Array(fixture.bytes))
      return Response.json({ ok: true, data: await server.service.sendInlineDraft(server.context, parsed) })
    })
    assert.equal(result.ok, true)
    assert.equal(server.stats.sends, 1)
    assert.equal(voice.stopped(), true)
  }
})

test("failed recorder stop rejects the send and releases the microphone", async () => {
  const voice = fakeVoice({ stopFails: true })
  await voice.capture.start()
  await assert.rejects(voice.capture.finish(), /Could not finish the recording/)
  assert.equal(voice.stopped(), true)
  assert.equal(voice.snapshot().phase, "idle")
})

test("an undecodable recording is rejected before it can become a sent attachment", async () => {
  const voice = fakeVoice({ validateRecording: async () => { throw new Error("No playable audio") } })
  await voice.capture.start()
  await assert.rejects(voice.capture.finish(), /No playable audio/)
  assert.equal(voice.stopped(), true)
  assert.equal(voice.snapshot().phase, "idle")
})

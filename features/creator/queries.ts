import "server-only"

/**
 * Reads for creator screens. These are the signed-in creator's rows.
 */

import {
  loadBrandPage,
  loadCampaignDetail,
  loadCreatorHome,
  loadCreatorNotifications,
  loadCreatorPrefs,
  loadCreatorProfile,
  loadCreatorShell,
  loadEarnings,
  loadExplorePage,
  loadMyCampaigns,
  loadWorkspace,
} from "@/features/creator/live-dashboard"
import { payoutLast4 } from "@/features/creator/service"
import { campaignSession } from "@/features/campaigns/session"

export async function getDashboardShell() {
  return loadCreatorShell()
}

export async function getCreatorHome() {
  return loadCreatorHome()
}

export async function getExplorePage() {
  return loadExplorePage()
}

export async function getCampaignDetail(id: string) {
  return loadCampaignDetail(id)
}

export async function getMyCampaigns() {
  return loadMyCampaigns()
}

export async function getWorkspace(id: string) {
  return loadWorkspace(id)
}

export async function getConversations() {
  return []
}

export async function getEarningsSummary() {
  return loadEarnings()
}

export async function getNotifications() {
  return loadCreatorNotifications()
}

export async function getCreatorProfile() {
  return loadCreatorProfile()
}

export async function getBrandPage(id: string) {
  return loadBrandPage(id)
}

export async function getCreatorNotificationPrefs() {
  return loadCreatorPrefs()
}

export async function getPayoutMask() {
  const session = await campaignSession()
  if (!session) return null
  return payoutLast4(session.userId)
}

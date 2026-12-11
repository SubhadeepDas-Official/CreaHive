/**
 * Reads for creator screens.
 * These return mock rows today. Swap the bodies for database reads later.
 * Pages should call this file and never import mock-data.
 */

import { connection } from "next/server"

import { mapBrandPage, mapEarnings, mapHome, mapNotifications, mapProfile, mapShell } from "@/features/creator/map-home"
import { mapCampaignDetail, mapExploreBrands, mapExploreCampaigns, mapMyCampaigns } from "@/features/creator/map-campaigns"
import { mapConversations, mapWorkspace } from "@/features/creator/map-workspace"
import {
  mockBrands,
  mockCampaigns,
  mockCreator,
  mockEarnings,
  mockMemberships,
  mockMonthlyNets,
  mockMonthPayouts,
  mockMessages,
  mockNotifications,
  mockUnread,
} from "@/features/creator/mock-data"

export async function getCreatorShell() {
  return mapShell(mockCreator, mockNotifications, mockUnread.size)
}

export async function getCreatorHome() {
  await connection()
  const recommended = mapExploreCampaigns(mockCampaigns, mockBrands, mockMemberships, mockCreator)
  return mapHome(mockCreator, mockCampaigns, mockMemberships, recommended, mockEarnings, mockMonthlyNets, mockMonthPayouts, new Date())
}

export async function getExplorePage() {
  return {
    campaigns: mapExploreCampaigns(mockCampaigns, mockBrands, mockMemberships, mockCreator),
    brands: mapExploreBrands(mockBrands),
  }
}

export async function getCampaignDetail(id: string) {
  const campaign = mockCampaigns.find((item) => item.id === id)
  if (!campaign) return null
  return mapCampaignDetail(campaign, mockBrands, mockMemberships, mockCreator)
}

export async function getMyCampaigns() {
  return mapMyCampaigns(mockCampaigns, mockBrands, mockMemberships)
}

export async function getWorkspace(id: string) {
  const campaign = mockCampaigns.find((item) => item.id === id)
  const membership = mockMemberships.find((item) => item.campaign_id === id)
  const brand = mockBrands.find((item) => item.user_id === campaign?.brand_id)
  if (!campaign || !membership || !brand) return null
  return mapWorkspace(campaign, brand, membership, mockMessages[id] ?? [])
}

export async function getConversations() {
  return mapConversations(mockCampaigns, mockBrands, mockMemberships, mockMessages, mockUnread)
}

export async function getEarningsSummary() {
  await connection()
  return mapEarnings(mockCampaigns, mockEarnings, new Date())
}

export async function getNotifications() {
  return mapNotifications(mockNotifications)
}

export async function getCreatorProfile() {
  return mapProfile(mockCreator)
}

export async function getBrandPage(id: string) {
  const brand = mockBrands.find((item) => item.user_id === id)
  if (!brand) return null
  const campaigns = mapExploreCampaigns(mockCampaigns, mockBrands, mockMemberships, mockCreator)
  return mapBrandPage(brand, campaigns)
}

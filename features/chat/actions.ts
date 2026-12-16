"use server"
import { z } from "zod"
import { createChatAction } from "@/server/create-chat-action"
import { beginChatUpload, updateChatInbox, chatWrite, downloadChatFile, finishChatUpload, loadChatCampaign, searchChatInbox, loadChatInbox, loadThread, searchChatMessages, sendChatMessage } from "@/features/chat/service"
import { fileInput, inboxActionInput, historyInput, inboxSearchInput, preferenceInput, privateInput, reactionInput, readInput, searchInput, sendInput, threadInput, uploadInput } from "@/features/chat/schemas"

export const refreshChatInbox = createChatAction(z.object({}).strict(), context => loadChatInbox(context))
export const fetchChatHistory = createChatAction(historyInput, (context, input) => loadThread(context, input.conversationId, input.before, input.messageId), { rateLimit: "operation" })
export const sendMessage = createChatAction(sendInput, sendChatMessage, { rateLimit: "operation" })
export const beginAttachment = createChatAction(fileInput, beginChatUpload)
export const finishAttachment = createChatAction(uploadInput, (context, input) => finishChatUpload(context, input.uploadId))
export const downloadAttachment = createChatAction(uploadInput, (context, input) => downloadChatFile(context, input.uploadId))
export const markConversationRead = createChatAction(readInput, (context, input) => chatWrite(context, "read", input))
export const reactToMessage = createChatAction(reactionInput, (context, input) => chatWrite(context, "reaction", input))
export const saveChatPreferences = createChatAction(preferenceInput, (context, input) => chatWrite(context, "preferences", input))
export const startPrivateChat = createChatAction(privateInput, (context, input) => chatWrite(context, "private", input))

export const searchMessages = createChatAction(searchInput, (context, input) => searchChatMessages(context, input.conversationId, input.query))

export const fetchChatCampaign = createChatAction(threadInput, (context, input) => loadChatCampaign(context, input.conversationId))

export const findChatConversations = createChatAction(inboxSearchInput, (context, input) => searchChatInbox(context, input.query))

export const updateInbox = createChatAction(inboxActionInput, (context, input) => updateChatInbox(context, input.conversationId, input.action))

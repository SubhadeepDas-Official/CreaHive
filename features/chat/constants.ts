/** Shared with the limits in the messaging migration and private bucket. */
export const CHAT_BUCKET = "chat-attachments"
export const CHAT_FILE_MAX = 10 * 1024 * 1024
export const CHAT_ATTACHMENTS_MAX = 3
export const CHAT_PAGE_SIZE = 50
export const CHAT_EMOJI = ["❤️", "👍", "🙌", "😊", "🎉", "🔥", "👏", "✅", "🙏", "👀", "😂", "🚀"] as const
export const CHAT_MIME = ["application/pdf", "text/plain", "image/jpeg", "image/png", "image/webp", "audio/mpeg", "audio/wav", "audio/ogg", "audio/webm", "audio/mp4"] as const
export const VOICE_MAX_SECONDS = 120

// Small voice notes use one authenticated request; larger attachments retain direct Storage uploads.
export const CHAT_INLINE_MAX = 2 * 1024 * 1024

export const CHAT_INBOX_ACTIONS = ["mark_unread", "mark_read", "archive", "unarchive", "pin", "unpin", "block", "unblock", "clear", "delete"] as const

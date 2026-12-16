import { handleChatRequest } from "@/features/chat/http"

export async function POST(request: Request, context: { params: Promise<{ operation: string }> }) {
  return handleChatRequest(request, (await context.params).operation)
}

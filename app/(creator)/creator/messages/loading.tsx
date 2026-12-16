/** Section placeholders while the messages route loads. */
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"

export default function Loading() {
  return <CreatorPageSkeleton screen="messages" />
}

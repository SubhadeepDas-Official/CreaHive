/** Section placeholders while the detail route loads. */
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"

export default function Loading() {
  return <CreatorPageSkeleton screen="detail" />
}

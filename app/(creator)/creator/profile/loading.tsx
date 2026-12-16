/** Section placeholders while the profile route loads. */
import { CreatorPageSkeleton } from "@/features/creator/components/page-skeleton"

export default function Loading() {
  return <CreatorPageSkeleton screen="profile" />
}

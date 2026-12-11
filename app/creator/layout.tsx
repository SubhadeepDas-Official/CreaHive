/** Creator routes share one shell. The frame sends other roles away. */

import { logoutAction } from "@/features/auth/actions"
import { CreatorFrame } from "@/features/creator/components/creator-frame"

export default function CreatorLayout({ children }: { children: React.ReactNode }) {
  return <CreatorFrame logout={logoutAction}>{children}</CreatorFrame>
}

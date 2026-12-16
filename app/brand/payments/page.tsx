/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { BrandPaymentsScreen } from "@/features/brand/components/payments-screen"

export const metadata = { title: "Payments · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>
}) {
  return (
    <BrandPageFrame
      screen="payments"
      searchParams={searchParams}
      render={({ data }) => <BrandPaymentsScreen data={data} />}
    />
  )
}

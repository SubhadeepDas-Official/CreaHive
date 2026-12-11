/** Whole rupees to integer paise. ₹500 is stored as 50000. */

export function rupeesToPaise(rupees: number) {
  return rupees * 100
}

const rupeeFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})

/** Indian grouping, for example ₹1,500. The landing page uses this too. */
export function formatRupees(rupees: number) {
  return rupeeFormat.format(rupees)
}

/** Stored paise, shown as whole rupees. */
export function formatPaise(paise: number) {
  return formatRupees(paise / 100)
}

/** Discovery filters operate on mock public creator fields, with amounts in paise. */
import { rupeesToPaise } from "@/lib/money"
import type {
  BrandCreator,
  CreatorFilters,
  CreatorSort,
} from "@/features/brand/types"

export function filterCreators(
  items: BrandCreator[],
  filter: CreatorFilters,
  sort: CreatorSort = "followers-desc"
) {
  const query = filter.query.trim().toLowerCase(),
    city = filter.city.trim().toLowerCase()
  return items
    .filter((item) => {
      if (query && !item.display_name.toLowerCase().includes(query))
        return false
      if (city && !item.city.toLowerCase().includes(city)) return false
      if (filter.state !== "any" && item.state !== filter.state) return false
      if (filter.niche !== "any" && !item.niches.includes(filter.niche))
        return false
      if (
        filter.language !== "any" &&
        !item.languages.includes(filter.language)
      )
        return false
      if (item.instagram_followers < Number(filter.followersMin)) return false
      if (
        filter.followersMax &&
        item.instagram_followers > Number(filter.followersMax)
      )
        return false
      if (item.starting_price_paise < rupeesToPaise(Number(filter.priceMin)))
        return false
      if (
        filter.priceMax &&
        item.starting_price_paise > rupeesToPaise(Number(filter.priceMax))
      )
        return false
      return (
        !filter.turnaround || item.turnaround_days <= Number(filter.turnaround)
      )
    })
    .sort((a, b) =>
      sort === "price-asc"
        ? a.starting_price_paise - b.starting_price_paise
        : sort === "followers-asc"
          ? a.instagram_followers - b.instagram_followers
          : b.instagram_followers - a.instagram_followers
    )
}

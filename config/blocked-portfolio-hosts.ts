/**
 * Sample links that point at a social profile.
 * The database check in the portfolio migration uses this same list.
 * Edit it here, then copy the hosts into the next migration. Do not keep a second list in a form.
 */

export const blockedPortfolioHosts = [
  "instagram.com",
  "youtube.com",
  "youtu.be",
  "linkedin.com",
  "facebook.com",
  "fb.com",
  "x.com",
  "twitter.com",
  "tiktok.com",
  "snapchat.com",
  "threads.net",
] as const

export const socialPortfolioMessage =
  "Social media links aren't allowed. Use a Google Drive, Dropbox, or other file link instead."

/** True when the host is one of the blocked sites, including a subdomain such as www.instagram.com. */
export function isBlockedPortfolioHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.$/, "")
  return blockedPortfolioHosts.some((blocked) => host === blocked || host.endsWith(`.${blocked}`))
}

/** Links a brand is allowed to see. Social URLs stay in the database and are left out of this list. */
export function portfolioLinksForBrand(links: string[]) {
  return links.filter((link) => {
    try {
      return !isBlockedPortfolioHost(new URL(link).hostname)
    } catch {
      return false
    }
  })
}

/** Same-page menu changes. The records are already loaded, so the address updates without another database read. */

const searchEvent = "creahive-page-search"

/** Returns true when this link only changes the query on the current page. */
export function showSamePage(href: string) {
  const url = new URL(href, window.location.origin)
  if (url.pathname !== window.location.pathname) return false
  const next = `${url.pathname}${url.search}${url.hash}`
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (next !== current) {
    // Keep Next's history state so the back button still leaves this page normally.
    window.history.replaceState(window.history.state, "", next)
    window.dispatchEvent(new Event(searchEvent))
  }
  return true
}

/** Hear address changes that did not go through the Next.js router. */
export function subscribePageSearch(onChange: () => void) {
  window.addEventListener(searchEvent, onChange)
  window.addEventListener("popstate", onChange)
  return () => {
    window.removeEventListener(searchEvent, onChange)
    window.removeEventListener("popstate", onChange)
  }
}

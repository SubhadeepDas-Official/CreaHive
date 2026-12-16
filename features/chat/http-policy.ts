/** Compare against the browser-facing Host, not Next's internal/canonical request URL host. */
export function chatRequestAllowed(request: Request, contentType = "application/json") {
  const origin = request.headers.get("origin")
  const site = request.headers.get("sec-fetch-site")
  const url = new URL(request.url)
  const expected = `${url.protocol}//${request.headers.get("host") ?? url.host}`
  return origin === expected && site !== "cross-site" && request.headers.get("content-type")?.split(";")[0].trim() === contentType
}

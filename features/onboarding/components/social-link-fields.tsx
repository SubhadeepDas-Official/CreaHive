/** Icons for the sample-link rows. Drawn here so the form does not need another icon package. */

export const socialLinkFields = [
  { id: "instagram", label: "Instagram" },
  { id: "facebook", label: "Facebook" },
  { id: "twitter", label: "Twitter" },
  { id: "youtube", label: "YouTube" },
  { id: "linkedin", label: "LinkedIn" },
] as const

export function SocialLinkIcon({ id }: { id: (typeof socialLinkFields)[number]["id"] }) {
  if (id === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    )
  }
  if (id === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
        <path
          fill="currentColor"
          d="M14.5 8.5V6.8c0-.7.5-1.1 1.2-1.1H17V3h-2.1C12.2 3 11 4.4 11 6.6v1.9H9v2.7h2V21h3.5v-9.8h2.3l.4-2.7h-2.7z"
        />
      </svg>
    )
  }
  if (id === "twitter") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
        <path fill="currentColor" d="M4 4h3.2l4.1 5.6L16.2 4H20l-6.3 7.2L20.4 20h-3.2l-4.5-6.1L7.6 20H4l6.6-7.6L4 4z" />
      </svg>
    )
  }
  if (id === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
        <rect x="2" y="6" width="20" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path fill="currentColor" d="M11 9.5v5l4.5-2.5L11 9.5z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path fill="currentColor" d="M8 10H6.5v7H8v-7zM7.2 6.2a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zM17.5 17v-3.8c0-1.8-1-2.7-2.3-2.7-1 0-1.5.6-1.8 1.1V10.5H12V17h1.5v-3.6c0-.9.5-1.5 1.3-1.5s1.2.6 1.2 1.5V17h1.5z" />
    </svg>
  )
}

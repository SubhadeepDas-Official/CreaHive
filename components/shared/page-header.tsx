/** Title row at the top of a creator screen. */

export function PageHeader({
  title,
  titleBadge,
  subtitle,
  action,
  hideHeading = false,
}: {
  title: string
  titleBadge?: React.ReactNode
  hideHeading?: boolean
  subtitle?: string
  action?: React.ReactNode
}) {
  const heading = <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className={hideHeading ? "sr-only" : undefined}>
        {titleBadge ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {heading}
            {titleBadge}
          </div>
        ) : heading}
        {subtitle ? <p className="mt-1 text-sm text-white/70">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  )
}

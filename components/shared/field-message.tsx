/** The red line under a field when that step is not valid yet. */

export function FieldMessage({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="mt-1 shrink-0 text-xs leading-4 text-red-200" role="alert">
      {message}
    </p>
  )
}

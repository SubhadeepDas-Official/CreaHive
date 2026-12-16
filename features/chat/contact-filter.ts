/** Links/attachments are explicitly allowed; personal-contact handoff remains blocked. */
export function messagePolicyError(body: string) {
  const digits: Record<string, string> = { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", shunya: "0", ek: "1", do: "2", teen: "3", chaar: "4", paanch: "5", chhe: "6", saat: "7", aath: "8", nau: "9" }
  const text = body.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 2406)).toLowerCase()
  const numbered = text.replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|shunya|ek|do|teen|chaar|paanch|chhe|saat|aath|nau)\b/g, word => digits[word])
  if (/\b[\w.+-]+\s*(?:@|\bat\b)\s*[\w-]+\s*(?:\.|\bdot\b)\s*[a-z]{2,}\b/.test(text)) return "Keep contact details on Creahive. Please remove the email address."
  if (/(?<!\d)(?:\+?91[\s().-]*)?[6-9](?:[\s().-]*\d){9}(?!\d)/.test(numbered) || /\b(?:whatsapp|telegram|dm me|direct payment|pay me directly|call me on)\b/.test(text) || /(?:https?:\/\/)?(?:wa\.me|t\.me|telegram\.me)(?:\/|\b)/.test(text) || /(?:^|\s)@[a-z0-9_]{2,}/.test(text)) return "Keep communication and payments on Creahive. Please remove personal contact details."
  return null
}

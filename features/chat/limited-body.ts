/** Bound bytes while reading: Content-Length alone is not trustworthy. */
export async function limitedBody(body: ReadableStream<Uint8Array> | null, maximum: number) {
  if (!body) return null
  const reader = body.getReader(), chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      size += chunk.value.byteLength
      if (size > maximum) { await reader.cancel(); return null }
      chunks.push(chunk.value)
    }
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length }
    return bytes
  } finally { reader.releaseLock() }
}

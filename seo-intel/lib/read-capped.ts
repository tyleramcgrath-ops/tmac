// Shared bounded reader: used for both direct and proxied responses so neither
// path can be made to buffer an unbounded body.

/** Read at most `maxBytes` of a response body and decode it as UTF-8. */
export async function readCapped(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return ''
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    chunks.push(value)
    if (total >= maxBytes) {
      await reader.cancel().catch(() => {})
      break
    }
  }
  const merged = new Uint8Array(Math.min(total, maxBytes))
  let offset = 0
  for (const chunk of chunks) {
    const slice = chunk.subarray(0, Math.min(chunk.byteLength, merged.byteLength - offset))
    merged.set(slice, offset)
    offset += slice.byteLength
    if (offset >= merged.byteLength) break
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged)
}

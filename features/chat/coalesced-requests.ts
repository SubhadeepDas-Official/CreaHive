/** Realtime events arriving during a read require one trailing read, not a lost update. */
export class CoalescedRequests {
  private running = new Map<string, { again: boolean; promise: Promise<void> }>()
  run(key: string, task: () => Promise<void>, replay = true): Promise<void> {
    const existing = this.running.get(key)
    if (existing) { existing.again ||= replay; return existing.promise }
    const entry = { again: false, promise: Promise.resolve() }
    entry.promise = Promise.resolve().then(async () => {
      try { do { entry.again = false; await task() } while (entry.again) }
      finally { this.running.delete(key) }
    })
    this.running.set(key, entry)
    return entry.promise
  }
}

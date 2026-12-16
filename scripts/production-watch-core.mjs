/** Watch source files, not generated output, dependency trees or documentation. */
import { readdir, stat, mkdir, open, readFile, unlink } from "node:fs/promises"
import { join } from "node:path"

const sourceFolders = new Set([
  "app",
  "src",
  "components",
  "features",
  "config",
  "lib",
  "types",
  "public",
  "styles",
  "hooks",
  "server",
])
const rootFile =
  /^(package(?:-lock)?\.json|tsconfig.*\.json|next\.config\..+|postcss\.config\..+|tailwind\.config\..+|(?:proxy|middleware)\.[jt]sx?|\.env.*)$/

export async function sourceSnapshot(root) {
  const result = new Map()
  async function visit(folder, prefix = "") {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue
      const name = prefix ? `${prefix}/${entry.name}` : entry.name
      if (entry.isDirectory()) {
        if (entry.name.startsWith(".") || entry.name === "node_modules")
          continue
        if (prefix || sourceFolders.has(entry.name))
          await visit(join(folder, entry.name), name)
      } else if (prefix || rootFile.test(entry.name)) {
        if (entry.name.endsWith(".tsbuildinfo")) continue
        try {
          const info = await stat(join(folder, entry.name))
          result.set(name, `${info.mtimeMs}:${info.size}`)
        } catch (error) {
          if (error.code !== "ENOENT") throw error
        }
      }
    }
  }
  await visit(root)
  return result
}

export function hasChanges(before, after) {
  return (
    before.size !== after.size ||
    [...after].some(([path, value]) => before.get(path) !== value)
  )
}

/** At most one build runs; saves during that build queue one more attempt. */
export function rebuildQueue(
  run,
  { delay = 800, onError = console.error } = {}
) {
  let timer,
    running = false,
    pending = false,
    closed = false
  async function drain() {
    timer = undefined
    if (closed || running || !pending) return
    pending = false
    running = true
    try {
      await run()
    } catch (error) {
      onError(error)
    } finally {
      running = false
      if (pending && !closed) timer = setTimeout(drain, delay)
    }
  }
  return {
    request() {
      if (closed) return
      pending = true
      clearTimeout(timer)
      timer = setTimeout(drain, delay)
    },
    close() {
      closed = true
      pending = false
      clearTimeout(timer)
    },
  }
}

/** A lock prevents two watchers from compiling into the same slots at once. */
export async function acquireWatchLock(root) {
  const folder = join(root, ".next-watch")
  const path = join(folder, "watcher.lock")
  await mkdir(folder, { recursive: true })
  async function create() {
    const file = await open(path, "wx")
    await file.writeFile(String(process.pid))
    await file.close()
    return async () => {
      await unlink(path).catch((error) => {
        if (error.code !== "ENOENT") throw error
      })
    }
  }
  try {
    return await create()
  } catch (error) {
    if (error.code !== "EEXIST") throw error
  }
  const pid = Number(await readFile(path, "utf8"))
  if (!Number.isInteger(pid) || pid < 1)
    throw new Error(
      "Invalid watcher lock. Remove .next-watch/watcher.lock and retry."
    )
  let alive = true
  try {
    process.kill(pid, 0)
  } catch (error) {
    if (error.code === "ESRCH") alive = false
  }
  if (alive)
    throw new Error(
      "A production watcher is already running. Use its Terminal or stop it first."
    )
  await unlink(path)
  return create()
}

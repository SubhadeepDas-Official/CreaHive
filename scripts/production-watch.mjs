/** Local optimized preview: build the inactive slot, then restart only after success. */
import { writeFile } from "node:fs/promises"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import {
  sourceSnapshot,
  hasChanges,
  rebuildQueue,
  acquireWatchLock,
} from "./production-watch-core.mjs"
import {
  portInUse,
  nextProcess,
  finished,
  stopChild,
  ready,
} from "./production-watch-process.mjs"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const cli = resolve(root, "node_modules/next/dist/bin/next")
const port = 3001
let unlock,
  server,
  builder,
  activeSlot,
  polling,
  closing = false,
  scanning = false
const log = (message) => console.log(`[production watch] ${message}`)

async function start(slot) {
  const child = nextProcess(
    root,
    cli,
    ["start", "--hostname", "127.0.0.1", "--port", String(port)],
    slot,
    true
  )
  server = child
  try {
    await ready(child)
  } catch (error) {
    await stopChild(child)
    throw error
  }
  child.once("exit", () => {
    if (!closing && server === child)
      log("Server stopped. Save a source file to rebuild and restart.")
  })
}

async function rebuild() {
  if (closing) return
  const slot = activeSlot === "a" ? "b" : "a"
  const other = slot === "a" ? "b" : "a"
  // Keep Next's generated types separate from the regular dev/build configuration.
  await writeFile(
    resolve(root, ".tsconfig.production-watch.json"),
    JSON.stringify(
      {
        extends: "./tsconfig.json",
        compilerOptions: { tsBuildInfoFile: `.next-watch/${slot}.tsbuildinfo` },
        include: [
          "next-env.d.ts",
          "**/*.ts",
          "**/*.tsx",
          "**/*.mts",
          `.next-watch/${slot}/types/**/*.ts`,
        ],
        exclude: ["node_modules", ".next", `.next-watch/${other}`],
      },
      null,
      2
    ) + "\n"
  )
  if (closing) return
  log(
    `Building updated app${activeSlot ? "; current app stays available" : ""}…`
  )
  builder = nextProcess(root, cli, ["build"], slot)
  const code = await finished(builder)
  builder = undefined
  if (closing) return
  if (code !== 0) {
    log(
      "Build failed. The last working app stays running. Fix the error and save to retry."
    )
    return
  }
  const previous = activeSlot
  const oldServer = server
  server = undefined
  await stopChild(oldServer)
  if (closing) return
  try {
    await start(slot)
    activeSlot = slot
    log(
      `Ready at http://localhost:${port} — refresh the browser for the latest changes.`
    )
  } catch (error) {
    log(`Restart failed: ${error.message}`)
    if (previous && !closing) {
      log("Restoring the previous working build…")
      await start(previous)
    }
  }
}

const queue = rebuildQueue(rebuild, { onError: (error) => log(error.message) })
async function shutdown() {
  if (closing) return
  closing = true
  clearInterval(polling)
  queue.close()
  log("Stopping watcher and its child processes…")
  await Promise.all([stopChild(builder), stopChild(server)])
  await unlock?.()
}
process.once("SIGINT", shutdown)
process.once("SIGTERM", shutdown)

try {
  unlock = await acquireWatchLock(root)
  if (await portInUse(port)) {
    throw new Error(
      `Port ${port} is already in use. Stop that server with Ctrl+C, then rerun npm run prod:watch.`
    )
  }
  let snapshot = await sourceSnapshot(root)
  polling = setInterval(async () => {
    if (scanning || closing) return
    scanning = true
    try {
      const next = await sourceSnapshot(root)
      if (hasChanges(snapshot, next)) {
        snapshot = next
        queue.request()
      }
    } catch (error) {
      log(`File scan failed: ${error.message}`)
    } finally {
      scanning = false
    }
  }, 1000)
  log(
    "Watching app code, styles, public assets, configuration and environment files. Ctrl+C to stop."
  )
  queue.request()
} catch (error) {
  console.error(`[production watch] ${error.message}`)
  await shutdown()
  process.exitCode = 1
}

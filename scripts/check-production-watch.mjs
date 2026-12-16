import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { setTimeout as pause } from "node:timers/promises"
import {
  sourceSnapshot,
  hasChanges,
  rebuildQueue,
  acquireWatchLock,
} from "./production-watch-core.mjs"
import {
  nextProcess,
  finished,
  ready,
  stopChild,
} from "./production-watch-process.mjs"

async function until(check) {
  const end = Date.now() + 3000
  while (!check()) {
    assert.ok(Date.now() < end, "Timed out waiting for watcher state")
    await pause(5)
  }
}

test("source scans detect edits, new assets, removals and config; ignore generated output", async () => {
  const root = await mkdtemp(join(tmpdir(), "creahive-watch-"))
  try {
    for (const folder of [
      "app",
      "public",
      ".next-watch/a",
      "node_modules/package",
      "docs",
    ])
      await mkdir(join(root, folder), { recursive: true })
    await writeFile(join(root, "app/page.tsx"), "first")
    let before = await sourceSnapshot(root)
    for (const file of [
      ".next-watch/a/generated.ts",
      "node_modules/package/index.js",
      "docs/note.md",
      "next-env.d.ts",
      ".tsconfig.production-watch.json",
    ])
      await writeFile(join(root, file), "ignored")
    assert.equal(hasChanges(before, await sourceSnapshot(root)), false)
    for (const file of [
      "app/page.tsx",
      "public/photo.png",
      "next.config.ts",
      ".env.local",
    ]) {
      await writeFile(join(root, file), "new content")
      const after = await sourceSnapshot(root)
      assert.equal(hasChanges(before, after), true, file)
      before = after
    }
    await rm(join(root, "public/photo.png"))
    assert.equal(hasChanges(before, await sourceSnapshot(root)), true)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test("rapid saves coalesce, builds never overlap, and edits during a build are queued", async () => {
  let runs = 0,
    concurrent = 0,
    maximum = 0,
    release
  const queue = rebuildQueue(
    async () => {
      runs++
      concurrent++
      maximum = Math.max(maximum, concurrent)
      if (runs === 1)
        await new Promise((resolve) => {
          release = resolve
        })
      concurrent--
    },
    { delay: 10 }
  )
  try {
    queue.request()
    queue.request()
    queue.request()
    await until(() => runs === 1)
    queue.request()
    queue.request()
    await pause(30)
    assert.equal(runs, 1)
    release()
    await until(() => runs === 2)
    assert.equal(maximum, 1)
    queue.close()
    queue.request()
    await pause(30)
    assert.equal(runs, 2)
  } finally {
    queue.close()
    release?.()
  }
})

test("a failed build is reported and the next save retries", async () => {
  let runs = 0
  const errors = []
  const queue = rebuildQueue(
    async () => {
      if (++runs === 1) throw new Error("Build rejected")
    },
    { delay: 5, onError: (error) => errors.push(error.message) }
  )
  try {
    queue.request()
    await until(() => errors.length === 1)
    queue.request()
    await until(() => runs === 2)
    assert.deepEqual(errors, ["Build rejected"])
  } finally {
    queue.close()
  }
})

test("Next child processes report readiness/failure and stop without orphaning", async () => {
  const root = await mkdtemp(join(tmpdir(), "creahive-watch-process-"))
  let child
  try {
    const cli = join(root, "fake-next.mjs")
    await writeFile(
      cli,
      `
      if (process.argv[2] === 'fail') process.exit(1)
      else { console.log('Ready in 1ms'); setInterval(() => {}, 1000) }
    `
    )
    child = nextProcess(root, cli, ["start"], "a", true)
    await ready(child)
    await stopChild(child)
    assert.ok(child.signalCode || child.exitCode !== null)
    const failed = nextProcess(root, cli, ["fail"], "b", true)
    await assert.rejects(ready(failed), /exited/)
    const build = nextProcess(root, cli, ["fail"], "b", true)
    assert.equal(await finished(build), 1)
  } finally {
    await stopChild(child)
    await rm(root, { recursive: true, force: true })
  }
})

test("a second watcher is refused and shutdown releases the lock", async () => {
  const root = await mkdtemp(join(tmpdir(), "creahive-watch-lock-"))
  try {
    const unlock = await acquireWatchLock(root)
    await assert.rejects(acquireWatchLock(root), /already running/)
    await unlock()
    const unlockAgain = await acquireWatchLock(root)
    await unlockAgain()
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

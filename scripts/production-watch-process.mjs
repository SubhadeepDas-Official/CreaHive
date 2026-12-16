/** Only children owned by this command are stopped; unrelated servers are never killed. */
import { spawn } from "node:child_process"
import { createConnection } from "node:net"

export function portInUse(port) {
  return new Promise((resolve, reject) => {
    const socket = createConnection({ host: "127.0.0.1", port })
    socket.setTimeout(2000)
    socket.once("connect", () => {
      socket.destroy()
      resolve(true)
    })
    socket.once("error", (error) => {
      socket.destroy()
      if (error.code === "ECONNREFUSED") resolve(false)
      else reject(error)
    })
    socket.once("timeout", () => {
      socket.destroy()
      reject(new Error("Port check timed out"))
    })
  })
}

export function nextProcess(root, cli, args, slot, capture = false) {
  return spawn(process.execPath, [cli, ...args], {
    cwd: root,
    env: { ...process.env, NODE_ENV: "production", CREAHIVE_WATCH_SLOT: slot },
    detached: process.platform !== "win32",
    stdio: capture ? ["inherit", "pipe", "pipe"] : "inherit",
  })
}

export function finished(child) {
  return new Promise((resolve, reject) => {
    child.once("error", reject)
    child.once("exit", (code) => resolve(code))
  })
}

export async function stopChild(child) {
  if (!child || child.exitCode !== null || child.signalCode) return
  function signal(value) {
    try {
      if (process.platform === "win32") child.kill(value)
      else process.kill(-child.pid, value)
    } catch (error) {
      if (error.code !== "ESRCH") throw error
    }
  }
  const exited = finished(child)
  signal("SIGTERM")
  const force = setTimeout(() => signal("SIGKILL"), 5000)
  try {
    await exited
  } finally {
    clearTimeout(force)
  }
}

export function ready(child) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => complete(new Error("Production server did not become ready")),
      30000
    )
    let output = ""
    function complete(error) {
      clearTimeout(timeout)
      child.off("error", fail)
      child.off("exit", exited)
      child.stdout.off("data", check)
      if (error) reject(error)
      else resolve()
    }
    function fail(error) {
      complete(error)
    }
    function exited() {
      complete(new Error("Production server exited before it was ready"))
    }
    function check(chunk) {
      output = (output + chunk.toString()).slice(-2000)
      if (/Ready in/.test(output)) complete()
    }
    child.stdout.on("data", (chunk) => process.stdout.write(chunk))
    child.stderr.on("data", (chunk) => process.stderr.write(chunk))
    child.stdout.on("data", check)
    child.once("error", fail)
    child.once("exit", exited)
  })
}

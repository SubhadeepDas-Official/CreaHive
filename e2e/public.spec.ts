/** Logged-out pages: they load, fit the screen, and name every image. */
import { expect, test } from "@playwright/test"

const paths = ["/", "/get-started", "/home", "/onboarding", "/brand", "/creator"]

test("public routes load without a page crash or sideways scroll", async ({ page }) => {
  const crashes: string[] = []
  page.on("pageerror", (error) => crashes.push(error.message))
  for (const path of paths) {
    // Signed-out /onboarding and dashboards redirect to login. That redirect can abort the first load.
    const response = await page.goto(path, { waitUntil: "load" }).catch((error: unknown) => {
      if (!(error instanceof Error) || !error.message.includes("ERR_ABORTED")) throw error
      return null
    })
    if (response) expect(response.status(), path).toBeLessThan(500)
    await page.waitForLoadState("networkidle")
    await expect(page.locator("body")).toBeVisible()
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(extra, path).toBeLessThanOrEqual(1)
    expect(await page.locator("img:not([alt])").count(), path).toBe(0)
  }
  expect(crashes).toEqual([])
})

test("login button shows a focus ring and signup asks for a role", async ({ page }) => {
  await page.goto("/get-started")
  const login = page.getByRole("button", { name: "Log in", exact: true })
  await login.focus()
  const outline = await login.evaluate((element) => getComputedStyle(element).outlineStyle)
  expect(outline).not.toBe("none")

  await page.getByRole("button", { name: "Sign up", exact: true }).click()
  await page.getByLabel("Email").fill("qa-role-check@example.com")
  await page.locator("#auth-password").fill("long-enough-password")
  await page.getByRole("button", { name: "Sign up", exact: true }).click()
  await expect(page.getByText("Choose whether you are a brand or a creator.")).toBeVisible()
})

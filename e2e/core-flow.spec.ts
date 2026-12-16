/**
 * One brand account and one creator account submit the login form.
 * A correct password stays on /get-started and shows the email-code step.
 * The test skips until those four environment variables are set. It does not create users.
 */
import { expect, test, type Page } from "@playwright/test"

const accountEnv = [
  "E2E_BRAND_EMAIL",
  "E2E_BRAND_PASSWORD",
  "E2E_CREATOR_EMAIL",
  "E2E_CREATOR_PASSWORD",
] as const

function missingAccountEnv() {
  return accountEnv.filter((name) => !process.env[name])
}

test.use({ trace: "off", screenshot: "off", video: "off" })

test.afterEach(async ({ page }) => {
  await page.locator("input[name='password'], input[type='password']").evaluateAll((elements) => {
    for (const element of elements) {
      if (element instanceof HTMLInputElement) element.value = ""
    }
  }).catch(() => undefined)
})

function withoutSecrets(text: string, secrets: string[]) {
  let message = text.replace(/\s+/g, " ").trim()
  for (const secret of secrets) {
    if (secret.length > 0) message = message.split(secret).join("[redacted]")
  }
  return message.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted]")
}

async function writeField(field: ReturnType<Page["locator"]>, value: string) {
  await field.evaluate((element, secret) => {
    if (!(element instanceof HTMLInputElement)) return
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
    setter?.call(element, secret)
    element.dispatchEvent(new Event("input", { bubbles: true }))
    element.dispatchEvent(new Event("change", { bubbles: true }))
  }, value)
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/get-started")
  const form = page.locator("form[data-hydrated='true']").filter({
    has: page.getByRole("button", { name: "Log in", exact: true }),
  })
  await form.waitFor()
  await expect(page.getByRole("heading", { name: "Welcome back!" })).toBeVisible()
  const emailField = form.getByLabel("Email")
  const passwordField = page.locator("#auth-password")
  await writeField(emailField, email)
  await writeField(passwordField, password)
  const passwordEntered = await passwordField.evaluate((element) => element instanceof HTMLInputElement && element.value.length > 0)
  if (!passwordEntered) throw new Error("The password field was empty when Log in was pressed.")
  await form.getByRole("button", { name: "Log in", exact: true }).click()
  await emailField.evaluate((element) => {
    if (element instanceof HTMLInputElement) element.value = ""
  })
  await passwordField.evaluate((element) => {
    if (element instanceof HTMLInputElement) element.value = ""
  })

  const deadline = Date.now() + 20_000
  while (Date.now() < deadline) {
    const path = await page.evaluate(() => location.pathname)
    if (!path.startsWith("/get-started")) return
    if (await page.getByRole("heading", { name: "Enter the email code" }).isVisible().catch(() => false)) return
    const card = page.locator("section").filter({ has: form })
    const formError = await card.getByRole("alert").allInnerTexts().catch(() => [])
    const message = withoutSecrets(formError.join(" "), [email, password])
    if (message) throw new Error(message)
    const dialog = page.locator("main").getByRole("dialog")
    if (await dialog.isVisible().catch(() => false)) {
      const dialogText = withoutSecrets(await dialog.innerText(), [email, password])
      if (dialogText) throw new Error(dialogText)
    }
    await page.waitForTimeout(200)
  }
  throw new Error("Sign-in did not finish. No error was shown.")
}

async function signOut(page: Page) {
  const menu = page.locator("button[aria-haspopup='menu']")
  if (await menu.count()) {
    await menu.click()
    await page.getByRole("menuitem", { name: "Log out" }).click()
  } else {
    await page.getByRole("button", { name: "Log out" }).click()
  }
  await page.waitForURL(/\/get-started/, { timeout: 20_000 })
}

test("brand and creator can sign in and sign out", async ({ page }, testInfo) => {
  if (testInfo.project.name !== "desktop") {
    test.skip(true, "Runs once, on the desktop project.")
    return
  }
  const missing = missingAccountEnv()
  if (missing.length > 0) {
    test.skip(true, `Missing ${missing.join(", ")}.`)
    return
  }
  const brandEmail = process.env.E2E_BRAND_EMAIL ?? ""
  const brandPassword = process.env.E2E_BRAND_PASSWORD ?? ""
  const creatorEmail = process.env.E2E_CREATOR_EMAIL ?? ""
  const creatorPassword = process.env.E2E_CREATOR_PASSWORD ?? ""
  await signIn(page, brandEmail, brandPassword)
  await finishSignedIn(page, /\/(brand|onboarding|home)(\/|$)/)
  await signIn(page, creatorEmail, creatorPassword)
  await finishSignedIn(page, /\/(creator|onboarding|home)(\/|$)/)
})

async function finishSignedIn(page: Page, appPath: RegExp) {
  const path = await page.evaluate(() => location.pathname)
  if (path.startsWith("/get-started")) {
    await expect(page.getByRole("heading", { name: "Enter the email code" })).toBeVisible()
    return
  }
  if (!appPath.test(path)) throw new Error("Sign-in left the login page but did not open the app.")
  await signOut(page)
}

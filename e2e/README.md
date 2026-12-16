# Browser tests

These tests open the site in Chromium. They do not create accounts.

## Public checks

From the project folder:

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

That starts the dev server on port 3000, unless something is already serving that port. To use another running site:

```bash
E2E_BASE_URL=http://127.0.0.1:3001 npm run test:e2e
```

Public tests cover the home page, get-started, and the signed-out redirects for brand and creator. They run at 1280px and at 375px. A page fails if it crashes, scrolls sideways, or has an image with no alt attribute.

## Brand and creator accounts

The signed-in test reads four variables. `playwright.config.ts` loads them from `.env.local` when that file exists. A variable already set in the shell is left as it is. The skip line names only the variables that are missing.

- `E2E_BRAND_EMAIL`
- `E2E_BRAND_PASSWORD`
- `E2E_CREATOR_EMAIL`
- `E2E_CREATOR_PASSWORD`

Do not put those values in the repo. The test uses the login form after it has hydrated. A correct password stays on `/get-started` and shows the email-code step, because the session is created only after that code. A wrong password, a rate limit, or another form error fails the test with that visible text. The message does not include the email or password. The test does not publish a campaign or send a chat message.

```bash
npx playwright test e2e/core-flow.spec.ts --project=desktop
```

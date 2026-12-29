# Tokri: a grocery site with a Playwright test suite

Tokri is a small grocery store website with six tabs: Home, Shop, Cart, Help, Dashboard and Test runner. The Playwright tests cover it end to end, and you can launch them from the Test runner tab and watch the results come in.

## Start

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm run setup    # once: installs packages and a test browser
npm start        # then open http://localhost:4173
```

Dashboard sign-in: `manager` / `basket123`. It is a demo gate, not real security.

## Run the tests

From the website, open **Test runner**, choose a suite and select **Run tests**. Tick **Show the browser, slowed down** to watch it work.

From the terminal:

| Command | What it does |
|---|---|
| `npm test` | Everything on desktop, plus sanity on a phone-sized screen |
| `npm run test:sanity` | The quick check |
| `npm run test:regression` | Search, filters, cart, checkout, dashboard |
| `npm run test:interactions` | Alerts, popups, frames, keyboard, mouse, files |
| `npm run test:api` | JSON data and network control |
| `npm run test:a11y` | Accessibility checks |
| `npm run demo` | Interactions in a visible, slowed-down browser |
| `npm run demo -- "drag and drop"` | One test, by any part of its title |
| `npm run test:ui` | Playwright's own UI mode, with time travel |
| `npm run test:debug` | Step through with the inspector |
| `npm run demo:failure` | A test that fails on purpose, to show the evidence kept |
| `npm run report` | Opens the last HTML report |
| `npm run test:visual:update` | Saves screenshots on this computer (do this first) |
| `npm run test:visual` | Compares against those screenshots |
| `npm run test:cross-browser` | Sanity in Chromium, Firefox and WebKit. Run `npx playwright install` first |

To test the deployed site, set `BASE_URL`:

```bash
BASE_URL=https://your-name.github.io/tokri npm test                      # macOS, Linux
$env:BASE_URL="https://your-name.github.io/tokri"; npm test              # Windows PowerShell
```

## Where each feature is tested

| Feature | Playwright API | File |
|---|---|---|
| Alert, confirm, prompt | `page.on('dialog')`, `accept`, `dismiss` | `tests/interactions/alerts.spec.ts` |
| Popup on the page | `getByRole('dialog')`, `addLocatorHandler` | `tests/interactions/popups.spec.ts` |
| New tab, new window | `waitForEvent('page')`, `waitForEvent('popup')` | `tests/interactions/popups.spec.ts` |
| Frame, nested frame | `frameLocator` | `tests/interactions/frames.spec.ts` |
| Shadow DOM, location | locators, `geolocation` | `tests/interactions/frames.spec.ts` |
| Auto-suggestions | `pressSequentially`, arrow keys | `tests/regression/search.spec.ts` |
| Keyboard | `keyboard.press`, `keyboard.type` | `tests/interactions/keyboard.spec.ts` |
| Dropdown, multi-select | `selectOption`, `toHaveValues`, `check` | `tests/interactions/dropdowns.spec.ts` |
| Drag, hover, right-click, scroll | `dragTo`, `hover`, `click({ button })` | `tests/interactions/mouse.spec.ts` |
| Upload, download | `setInputFiles`, `waitForEvent('download')` | `tests/interactions/files.spec.ts` |
| Dates and clock | `page.clock` | `tests/interactions/dates-and-time.spec.ts` |
| Tests driven by JSON | loops over `test-data/*.json` | `search.spec.ts`, `checkout.spec.ts` |
| Fetching JSON | `request.get`, `toBeOK` | `tests/api/data.spec.ts` |
| Mocking, failures, offline | `page.route`, `setOffline` | `tests/api/network.spec.ts` |
| Table sort, filter, paging | `filter`, `allInnerTexts` | `tests/regression/dashboard.spec.ts` |
| Sign in once, reuse it | setup project, `storageState` | `tests/auth.setup.ts` |
| Full purchase | `test.step` | `tests/regression/checkout.spec.ts` |
| Accessibility | axe, `toMatchAriaSnapshot` | `tests/a11y/a11y.spec.ts` |
| Screenshots | `toHaveScreenshot`, `mask` | `tests/visual/visual.spec.ts` |

Page objects are in `pages/`, shared fixtures in `fixtures/test.ts`.

## A ten-minute interview demo

1. Open the site, add an item, and show the Dashboard.
2. Open Test runner and run **Sanity**. It takes a few seconds.
3. Run **Interactions** with the browser visible, and explain two or three as they pass.
4. Open the full report, pick a test and open its trace. Runs started from the website always record one.
5. Run **Failure example** and show the error, screenshot, video and trace.
6. Open `checkout.spec.ts` and walk through the end-to-end test, the page objects and the JSON data.

Run it all once beforehand on the computer you will use.

## Hosting and delivery

Pull requests are tested before they can merge. Each merge goes to a QA pod, gets an AI review, and reaches the public GitHub Pages site once approved. Setup and a demo script are in [PIPELINE.md](PIPELINE.md).

The hosted Test runner tab shows the last saved run instead of launching one, because a static host cannot open browsers. To refresh what it shows:

```bash
npm run publish-results   # then commit site/data/last-run.json
```

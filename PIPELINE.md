# From pull request to public site

| Step | What happens | File |
|---|---|---|
| 1. Pull request | Sanity tests run on every push. If one fails, merging is blocked and a comment names the failing tests. | `.github/workflows/playwright.yml` |
| 2. Merge | Needs the sanity tests to pass on up-to-date code, and your approval as owner. | Rules "Sanity must pass" and "Owner must approve" |
| 3. QA | The site is built once, deployed to the QA pod, and the full suite runs against it. If the pod does not start, QA goes back to the previous build. | `.github/workflows/release.yml` |
| 4. AI review | Issues, use cases and test cases are posted on the pull request, with the QA link. | `.github/workflows/ai-review.yml` |
| 5. Approved tests | Comment `/approve TC1 TC3` or `/approve all` on the pull request. AI writes only those as Playwright tests, keeps the ones that pass, and you add them with a pull request. | `.github/workflows/ai-tests.yml` |
| 6. Release | After you approve, the same build goes to the public site and sanity runs there. | `.github/workflows/release.yml` |

Every address has a `/version.json` that shows which commit it is serving.

## Set it up once

You need [Git](https://git-scm.com), [Node.js](https://nodejs.org) 20 or newer, the [GitHub CLI](https://cli.github.com) and a free GitHub account. No step needs a credit card.

### 1. Create the QA cluster

1. Start the [Red Hat Developer Sandbox](https://developers.redhat.com/developer-sandbox) and open **OpenShift**. Sign-up asks for a phone number.
2. Select **+** (Import YAML) at the top, paste all of `deploy/k8s/deployer.yaml` and select **Create**.
3. Open **Secrets**, then `github-deployer-token`, and copy the value of `token`. Keep it private.
4. Select your name, then **Copy login command**. Note the address after `--server=`. Do not use the token shown there; it expires.
5. Note your project name, usually `yourname-dev`.

### 2. Get a Gemini key

Create one in [Google AI Studio](https://aistudio.google.com/apikey). Leave billing off, so it cannot charge you.

### 3. Create the repository

In this folder:

```bash
gh auth login
node scripts/setup-github.mjs tokri
```

It asks for the values above, creates a **public** repository, uploads the code, turns on GitHub Pages and adds the merge rules.

Run it from your own GitHub account, because that account becomes the only approver, for pull requests and for the public site.

Add developers under **Settings > Collaborators**. They can open pull requests, but only you can approve them.

GitHub does not let anyone approve their own pull request. On yours, tick the option to bypass the approval rule and merge. Sanity still has to pass.

### 4. Make the image public

The first QA deployment fails, because GitHub keeps new images private.

1. On your GitHub profile open **Packages**, then `tokri`, then **Package settings**.
2. Under **Change visibility**, choose **Public**.
3. In **Actions**, open the failed run and select **Re-run failed jobs**.

## Try it

1. Make a branch. In `site/js/app.js` change `added to cart` to `added to basket`. Push it and open a pull request.
2. **Sanity gate** fails, the merge button is blocked and a comment names the test.
3. Change the words back, add a small real change, and push. The comment turns green.
4. Approve and merge (on your own pull request, use the bypass option). Follow **Actions**, then **QA and release**.
5. Open the QA link and read the AI review on the pull request.
6. In the same run select **Review deployments** and approve. The public address is `https://YOUR-NAME.github.io/tokri/`.

## Before a demo

The sandbox stops pods after 12 hours. In **Actions** choose **Wake QA**, then **Run workflow**.

The sandbox itself ends after 30 days. To continue, start a new one, repeat step 1 of the setup, and update `OPENSHIFT_TOKEN`, `OPENSHIFT_SERVER` and `OPENSHIFT_NAMESPACE` under **Settings > Secrets and variables > Actions**.

Test reports are kept for 30 days on each run. Comments on pull requests stay.

## Good to know

- Carts and orders are saved in each visitor's own browser, not in the pod, so restarting the pod loses nothing.
- Comment `/qa-review` on a pull request to run the AI review again, before or after merging.
- Google may use free-tier text to improve its products. Use a paid key or another tool for private code.
- Gemini models change. To use others, add a variable `GEMINI_MODELS` with names separated by commas.
- The AI review never blocks a release. QA decides.

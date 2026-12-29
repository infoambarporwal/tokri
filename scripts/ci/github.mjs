// Small helpers for talking to a pull request. No dependencies.
const { GITHUB_API_URL = 'https://api.github.com', GITHUB_REPOSITORY, GH_TOKEN } = process.env;

export async function github(path, options = {}) {
  const res = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}${path}`, {
    ...options, headers: { authorization: `Bearer ${GH_TOKEN}`, accept: 'application/vnd.github+json', 'content-type': 'application/json' },
  });
  if (!res.ok) throw new Error(`GitHub said ${res.status} for ${path}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

export async function allPages(path) {
  const all = [];
  for (let page = 1; page <= 30; page++) {
    const batch = await github(`${path}?per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

// Text from tests or from the AI is shown as plain words: no mentions, HTML, links or images.
export const plain = (s) => String(s ?? '').replace(/\u001b\[[0-9;]*m/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/@/g, '@\u200b').replace(/\]\(/g, '] (').replace(/https?:\/\//gi, (m) => m.replace('://', ':\u200b//')).replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();

// Keeps one comment per kind and updates it, so re-runs do not fill the pull request.
export async function upsertComment(pr, kind, body, { onlyIfExists = false } = {}) {
  const marker = `<!-- tokri:${kind} -->`;
  const old = (await allPages(`/issues/${pr}/comments`)).find((c) => c.user?.type === 'Bot' && c.body?.startsWith(marker));
  if (!old && onlyIfExists) return;
  const payload = { body: `${marker}\n${body}`.slice(0, 65_000) };
  if (old) await github(`/issues/comments/${old.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
  else await github(`/issues/${pr}/comments`, { method: 'POST', body: JSON.stringify(payload) });
}

// Asks Gemini for an answer in a fixed shape. Tries the next model if one is busy.
const { GEMINI_API_KEY, GEMINI_URL = 'https://generativelanguage.googleapis.com' } = process.env;
const MODELS = (process.env.GEMINI_MODELS || 'gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash-lite').split(',');
if (!GEMINI_API_KEY) { console.error('::error::GEMINI_API_KEY is not set. Add it under Settings > Secrets and variables > Actions.'); process.exit(1); }

export async function ask({ system, prompt, schema }) {
  let last;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, Number(process.env.RETRY_MS ?? 20_000)));
      try {
        const res = await fetch(`${GEMINI_URL}/v1beta/models/${model}:generateContent`, {
          method: 'POST', signal: AbortSignal.timeout(180_000), headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema } }),
        });
        if (!res.ok) {
          last = `${model}: ${res.status} ${(await res.text()).slice(0, 300)}`;
          if (![429, 500, 503].includes(res.status)) break; // retrying will not help; try the next model
          continue;
        }
        const answer = (await res.json()).candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? '').join('');
        return { model, ...JSON.parse(answer) };
      } catch (e) { last = `${model}: ${e.message}`; }
    }
    console.log(`Moving on from ${last}`);
  }
  throw new Error(`No Gemini model answered. Last problem: ${last}`);
}

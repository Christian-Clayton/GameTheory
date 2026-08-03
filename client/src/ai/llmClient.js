/**
 * Asks the backend proxy to get the LLM's chosen move. Throws on any failure
 * (network, bad key, unparsable reply) so callers can fall back gracefully.
 *
 * @param {object} req
 * @param {{provider: string, apiKey: string, model: string, baseUrl?: string}} req.config
 * @param {string} req.scenarioName
 * @param {string[]} req.strategyLabels
 * @param {number[][][]} req.matrix
 * @param {object[]} req.history
 * @param {'row'|'col'} req.player
 * @returns {Promise<{move: number, rationale?: string}>}
 */
export async function requestLlmMove(req) {
  const res = await fetch('/api/llm/move', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: `Request failed with status ${res.status}` }));
    throw new Error(body.error ?? `Request failed with status ${res.status}`);
  }

  const data = await res.json();
  if (typeof data.move !== 'number') {
    throw new Error('LLM proxy returned an invalid response.');
  }
  return { move: data.move, rationale: data.rationale };
}

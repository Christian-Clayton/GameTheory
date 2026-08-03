export function buildMovePrompt({ scenarioName, strategyLabels, matrix, history, player }) {
  const lines = [];
  lines.push(
    `You are playing the "${scenarioName}" simultaneous-move matrix game as the ${player === 'row' ? 'ROW' : 'COLUMN'} player.`
  );
  lines.push(`Strategies (index: label): ${strategyLabels.map((l, i) => `${i}:${l}`).join(', ')}`);
  lines.push('Payoff matrix, cell = [row_payoff, col_payoff]:');
  matrix.forEach((row, r) => {
    const rowDesc = row
      .map((cell, c) => `vs ${strategyLabels[c] ?? c} -> [${cell[0]}, ${cell[1]}]`)
      .join('; ');
    lines.push(`Row ${r} (${strategyLabels[r] ?? r}): ${rowDesc}`);
  });
  if (history?.length) {
    lines.push('Move history so far (row, col):');
    history.forEach((h) => lines.push(`Round ${h.round}: row=${strategyLabels[h.row] ?? h.row}, col=${strategyLabels[h.col] ?? h.col}`));
  } else {
    lines.push('No rounds have been played yet.');
  }
  lines.push(
    `Choose the strategy index (0-${strategyLabels.length - 1}) that maximizes your expected payoff as the ${player.toUpperCase()} player, reasoning about the opponent's likely strategy and any pattern in the history.`
  );
  lines.push(
    'Respond with ONLY a compact JSON object, no markdown, in the form: {"move": <integer index>, "rationale": "<one short sentence>"}'
  );
  return lines.join('\n');
}

export function parseMoveResponse(text, size) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const obj = JSON.parse(jsonMatch[0]);
      const move = Number(obj.move);
      if (Number.isInteger(move) && move >= 0 && move < size) {
        return { move, rationale: typeof obj.rationale === 'string' ? obj.rationale : undefined };
      }
    } catch {
      // fall through to numeric fallback
    }
  }
  const numMatch = text.match(/-?\d+/);
  if (numMatch) {
    const move = Number(numMatch[0]);
    if (Number.isInteger(move) && move >= 0 && move < size) return { move };
  }
  return null;
}

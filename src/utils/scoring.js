/**
 * Scoring logic for the Prode Mundial 2026.
 *
 * Points system:
 *   3 pts — Exact score (goalsA and goalsB both correct)
 *   1 pt  — Correct winner or draw (but wrong exact score)
 *   0 pts — Wrong prediction
 *
 * NOTE: This module is pure and database-agnostic.
 * When connecting a real backend, only the data source changes — not this logic.
 */

/**
 * Returns the winner sign: 1 = teamA wins, -1 = teamB wins, 0 = draw.
 */
function getWinner(goalsA, goalsB) {
  return Math.sign(goalsA - goalsB);
}

/**
 * Calculates points for a single match prediction.
 *
 * @param {{ goalsA: number, goalsB: number }} prediction
 * @param {{ goalsA: number, goalsB: number } | null} result - null if match not played
 * @returns {number | null} points (0, 1 or 3), or null if match not played
 */
export function calculateMatchPoints(prediction, result) {
  if (!result) return null;

  const isExact =
    prediction.goalsA === result.goalsA &&
    prediction.goalsB === result.goalsB;

  if (isExact) return 3;

  const predWinner = getWinner(prediction.goalsA, prediction.goalsB);
  const realWinner = getWinner(result.goalsA, result.goalsB);

  if (predWinner === realWinner) return 1;

  return 0;
}

/**
 * Calculates total points from all predictions.
 *
 * @param {Record<string, { goalsA: number, goalsB: number }>} predictions - keyed by matchId
 * @param {Array} matches
 * @returns {{ total: number, exact: number, partial: number, wrong: number, pending: number }}
 */
export function calculateTotalPoints(predictions, matches) {
  let total = 0;
  let exact = 0;
  let partial = 0;
  let wrong = 0;
  let pending = 0;

  for (const match of matches) {
    const prediction = predictions[match.id];
    if (!prediction) continue;

    const points = calculateMatchPoints(prediction, match.result);

    if (points === null) {
      pending++;
    } else if (points === 3) {
      total += 3;
      exact++;
    } else if (points === 1) {
      total += 1;
      partial++;
    } else {
      wrong++;
    }
  }

  return { total, exact, partial, wrong, pending };
}

/**
 * Returns a human-readable label for a points value.
 */
export function getPointsLabel(points) {
  if (points === null) return 'Pendiente';
  if (points === 3) return 'Pleno';
  if (points === 1) return 'Ganador';
  return 'Error';
}

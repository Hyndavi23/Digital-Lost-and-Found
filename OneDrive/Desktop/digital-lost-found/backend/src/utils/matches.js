function tokens(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
}

function overlapScore(a, b) {
  const setA = new Set(tokens(a));
  const setB = new Set(tokens(b));
  if (!setA.size || !setB.size) return 0;
  let hits = 0;
  for (const token of setA) {
    if (setB.has(token)) hits += 1;
  }
  return hits / Math.max(setA.size, setB.size);
}

function locationScore(a = "", b = "") {
  const left = a.toLowerCase();
  const right = b.toLowerCase();
  if (!left || !right) return 0;
  if (left === right) return 1;
  if (left.includes(right) || right.includes(left)) return 0.7;
  return overlapScore(left, right);
}

/**
 * Heuristic suggestions only — never treat as confirmed matches.
 */
export function scorePossibleMatch(source, candidate) {
  if (!source || !candidate) return 0;
  if (String(source._id) === String(candidate._id)) return 0;
  if (source.type === candidate.type) return 0;
  if (String(source.reporter) === String(candidate.reporter?._id || candidate.reporter)) return 0;
  if (["returned", "closed"].includes(candidate.status)) return 0;

  const categoryScore = source.category === candidate.category ? 1 : 0;
  const nameScore = overlapScore(source.itemName, candidate.itemName);
  const locScore = locationScore(source.location, candidate.location);

  if (categoryScore === 0 && nameScore < 0.2) return 0;

  const score = categoryScore * 0.45 + nameScore * 0.35 + locScore * 0.2;
  return Number(score.toFixed(3));
}

export function rankPossibleMatches(source, candidates, limit = 5) {
  return candidates
    .map((candidate) => ({
      report: candidate,
      score: scorePossibleMatch(source, candidate),
      suggestionLabel: "Possible match suggestion — not a confirmed match",
    }))
    .filter((row) => row.score >= 0.35)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

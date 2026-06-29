export function normalizeKoreanAnswer(value = "") {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, "")
    .trim();
}

export function levenshteinSimilarity(a, b) {
  if (!a && !b) return 1;
  if (!a || !b) return 0;

  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let i = 0; i < rows; i += 1) dp[i][0] = i;
  for (let j = 0; j < cols; j += 1) dp[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  const distance = dp[a.length][b.length];
  return Math.max(0, 1 - distance / Math.max(a.length, b.length));
}

export function diceBigramSimilarity(a, b) {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigrams = (value) => {
    const map = new Map();
    for (let index = 0; index < value.length - 1; index += 1) {
      const pair = value.slice(index, index + 2);
      map.set(pair, (map.get(pair) || 0) + 1);
    }
    return map;
  };

  const first = bigrams(a);
  const second = bigrams(b);
  let intersection = 0;

  first.forEach((count, pair) => {
    intersection += Math.min(count, second.get(pair) || 0);
  });

  return (2 * intersection) / (a.length - 1 + b.length - 1);
}

export function eventNameSimilarityPercent(userAnswer, acceptedEventNames) {
  const normalizedUser = normalizeKoreanAnswer(userAnswer);
  if (!normalizedUser) return 0;

  const scores = acceptedEventNames.map((candidate) => {
    const normalizedCandidate = normalizeKoreanAnswer(candidate);
    if (normalizedUser === normalizedCandidate) return 1;
    return Math.max(
      levenshteinSimilarity(normalizedUser, normalizedCandidate),
      diceBigramSimilarity(normalizedUser, normalizedCandidate)
    );
  });

  return Math.round(Math.max(...scores, 0) * 100);
}

export function similarityLabel(percent) {
  if (percent >= 90) return "매우 유사";
  if (percent >= 70) return "대체로 유사";
  if (percent >= 40) return "일부 일치";
  return "낮음";
}


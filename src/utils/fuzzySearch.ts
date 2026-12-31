import type {Product} from '../screens/WishListScreen';

export type SearchableProduct = Product & {
  nameLower: string;
  brandLower: string;
  categoryLower: string;
  descriptionLower: string;
  keywordsLower: string[];
};

/**
 * Computes Levenshtein edit distance with early exit when distance exceeds maxDist.
 */
export function boundedLevenshtein(
  a: string,
  b: string,
  maxDist: number,
): number {
  const lenA = a.length;
  const lenB = b.length;

  if (Math.abs(lenA - lenB) > maxDist) {
    return maxDist + 1;
  }
  if (lenA === 0) {
    return lenB;
  }
  if (lenB === 0) {
    return lenA;
  }

  let prev = new Array<number>(lenB + 1);
  let curr = new Array<number>(lenB + 1);

  for (let j = 0; j <= lenB; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= lenA; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const charA = a.charCodeAt(i - 1);

    for (let j = 1; j <= lenB; j++) {
      const cost = charA === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost,
      );
      curr[j] = val;
      if (val < rowMin) {
        rowMin = val;
      }
    }

    if (rowMin > maxDist) {
      return maxDist + 1;
    }

    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[lenB];
}

function getAllowedTypos(tokenLength: number): number {
  if (tokenLength <= 2) {
    return 0;
  }
  if (tokenLength <= 5) {
    return 1;
  }
  return 2;
}

export function scoreTokenAgainstWords(token: string, words: string[]): number {
  let best = 0;
  const maxDist = getAllowedTypos(token.length);

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (word === token) {
      return 100;
    }
    if (word.startsWith(token)) {
      if (80 > best) {
        best = 80;
      }
      continue;
    }
    if (token.length >= 3 && word.includes(token)) {
      if (65 > best) {
        best = 65;
      }
      continue;
    }
    if (maxDist > 0) {
      const dist = boundedLevenshtein(token, word, maxDist);
      if (dist <= maxDist) {
        const fuzzyScore = dist === 1 ? 50 : 35;
        if (fuzzyScore > best) {
          best = fuzzyScore;
        }
      }
    }
  }

  return best;
}

/**
 * Performs typo-tolerant, relevance-ranked fuzzy search across products.
 */
export function fuzzySearchProducts(
  items: SearchableProduct[],
  rawQuery: string,
  limit = 60,
): Product[] {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return [];
  }

  const scored: Array<{product: SearchableProduct; score: number}> = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    // Fast path: full query substring match in name/brand/category
    let fullPhraseBonus = 0;
    if (item.nameLower.includes(normalized)) {
      fullPhraseBonus = item.nameLower.startsWith(normalized) ? 120 : 90;
    } else if (item.brandLower.includes(normalized)) {
      fullPhraseBonus = 85;
    } else if (item.categoryLower.includes(normalized)) {
      fullPhraseBonus = 70;
    }

    const nameWords = item.nameLower.split(/[\s\-']+/).filter(Boolean);
    const brandWords = item.brandLower.split(/[\s\-']+/).filter(Boolean);
    const keywordWords = item.keywordsLower.flatMap(k =>
      k.split(/[\s\-']+/).filter(Boolean),
    );

    let totalScore = fullPhraseBonus;
    let allTokensMatched = true;

    for (let t = 0; t < tokens.length; t++) {
      const token = tokens[t];
      const nameScore = scoreTokenAgainstWords(token, nameWords);
      const brandScore = scoreTokenAgainstWords(token, brandWords) * 0.95;
      const kwScore = scoreTokenAgainstWords(token, keywordWords) * 0.8;
      const tokenBest = Math.max(nameScore, brandScore, kwScore);

      if (tokenBest === 0) {
        allTokensMatched = false;
        break;
      }
      totalScore += tokenBest;
    }

    if (allTokensMatched || fullPhraseBonus > 0) {
      scored.push({product: item, score: totalScore});
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(entry => entry.product);
}

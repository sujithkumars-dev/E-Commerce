import type {Product} from '../screens/WishListScreen';
import {
  boundedLevenshtein,
  scoreTokenAgainstWords,
  type SearchableProduct,
} from './fuzzySearch';
import {SEMANTIC_CONCEPTS, STOP_WORDS} from './semanticSearch';

const CONCEPT_KEYS = Object.keys(SEMANTIC_CONCEPTS);

/**
 * Resolves a query token to a semantic concept rule, allowing up to 1 typo
 * for concept words of length >= 4 (e.g. "sumer" -> "summer", "walkng" -> "walking").
 */
function resolveConceptRule(token: string) {
  if (SEMANTIC_CONCEPTS[token]) {
    return SEMANTIC_CONCEPTS[token];
  }
  if (token.length < 4) {
    return null;
  }

  let bestKey: string | null = null;
  let bestDist = 2;

  for (let i = 0; i < CONCEPT_KEYS.length; i++) {
    const key = CONCEPT_KEYS[i];
    if (key.length < 4) {
      continue;
    }
    const dist = boundedLevenshtein(token, key, 1);
    if (dist < bestDist) {
      bestDist = dist;
      bestKey = key;
      if (dist === 1) {
        break;
      }
    }
  }

  return bestKey ? SEMANTIC_CONCEPTS[bestKey] : null;
}

/**
 * Hybrid search combining:
 * 1. Exact/prefix phrase relevance
 * 2. Typo-tolerant fuzzy token matching
 * 3. Intent/concept semantic expansion (with fuzzy concept-key resolution)
 * 4. Multi-token coverage & seasonal/contextual exclusions
 */
export function hybridSearchProducts(
  items: SearchableProduct[],
  rawQuery: string,
  limit = 60,
): Product[] {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const meaningfulTokens = rawTokens.filter(t => !STOP_WORDS.has(t));
  const tokens = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;

  const tokenPlans = tokens.map(token => {
    const rule = resolveConceptRule(token);
    return {
      token,
      expandsTo: rule ? rule.expandsTo : [],
      excludeIfContains: rule?.excludeIfContains || [],
    };
  });

  const hasExclusions = tokenPlans.some(p => p.excludeIfContains.length > 0);
  const scored: Array<{product: SearchableProduct; score: number}> = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    if (hasExclusions) {
      let excluded = false;
      for (let t = 0; t < tokenPlans.length; t++) {
        const excludes = tokenPlans[t].excludeIfContains;
        for (let e = 0; e < excludes.length; e++) {
          const ex = excludes[e];
          if (
            item.nameLower.includes(ex) ||
            item.descriptionLower.includes(ex) ||
            item.keywordsLower.some(k => k.includes(ex))
          ) {
            excluded = true;
            break;
          }
        }
        if (excluded) {
          break;
        }
      }
      if (excluded) {
        continue;
      }
    }

    let phraseBonus = 0;
    if (item.nameLower.includes(normalized)) {
      phraseBonus = item.nameLower.startsWith(normalized) ? 140 : 100;
    } else if (item.brandLower.includes(normalized)) {
      phraseBonus = 95;
    } else if (item.categoryLower.includes(normalized)) {
      phraseBonus = 75;
    }

    const nameWords = item.nameLower.split(' ');
    const brandWords = item.brandLower.split(' ');
    const keywordWords = item.keywordsLower;

    let tokenTotal = 0;
    let matchedCount = 0;

    for (let t = 0; t < tokenPlans.length; t++) {
      const {token, expandsTo} = tokenPlans[t];

      // Semantic concept score
      let semanticScore = 0;
      for (let c = 0; c < expandsTo.length; c++) {
        const phrase = expandsTo[c];
        if (item.nameLower.includes(phrase)) {
          semanticScore = Math.max(semanticScore, 75);
        } else if (item.keywordsLower.some(k => k.includes(phrase))) {
          semanticScore = Math.max(semanticScore, 65);
        } else if (item.descriptionLower.includes(phrase)) {
          semanticScore = Math.max(semanticScore, 55);
        } else if (
          item.categoryLower.includes(phrase) ||
          item.brandLower.includes(phrase)
        ) {
          semanticScore = Math.max(semanticScore, 50);
        }
      }

      // Fuzzy + direct token score (run when token isn't an expanded concept)
      let fuzzyScore = 0;
      if (expandsTo.length === 0) {
        const descBonus =
          token.length >= 3 && item.descriptionLower.includes(token) ? 45 : 0;
        fuzzyScore = Math.max(
          scoreTokenAgainstWords(token, nameWords),
          scoreTokenAgainstWords(token, brandWords) * 0.95,
          scoreTokenAgainstWords(token, keywordWords) * 0.85,
          descBonus,
        );
      }

      const combined =
        fuzzyScore > 0 && semanticScore > 0
          ? Math.max(fuzzyScore, semanticScore) + 15
          : Math.max(fuzzyScore, semanticScore);

      if (combined > 0) {
        matchedCount++;
        tokenTotal += combined;
      }
    }

    if (matchedCount > 0 || phraseBonus > 0) {
      const coverageBonus =
        tokens.length > 1 ? (matchedCount / tokens.length) * 65 : 0;
      scored.push({
        product: item,
        score: phraseBonus + tokenTotal + coverageBonus,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(entry => entry.product);
}

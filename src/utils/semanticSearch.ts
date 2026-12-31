import type {Product} from '../screens/WishListScreen';
import {boundedLevenshtein, type SearchableProduct} from './fuzzySearch';

export const STOP_WORDS = new Set([
  'for',
  'the',
  'a',
  'an',
  'with',
  'and',
  'or',
  'in',
  'on',
  'to',
  'of',
  'by',
  'me',
  'my',
  'good',
  'best',
  'nice',
  'some',
  'wear',
  'looking',
  'want',
  'need',
]);

type ConceptRule = {
  expandsTo: string[];
  excludeIfContains?: string[];
};

export const SEMANTIC_CONCEPTS: Record<string, ConceptRule> = {
  comfortable: {
    expandsTo: [
      'memory foam',
      'eva foam',
      'croslite',
      'breathable mesh',
      'cotton',
      'relaxed fit',
      'flats',
      'sneakers',
      'sandals',
      'skechers',
      'crocs',
      'comfort footwear',
    ],
  },
  comfort: {
    expandsTo: [
      'memory foam',
      'eva foam',
      'croslite',
      'cotton',
      'relaxed fit',
      'flats',
      'sandals',
      'skechers',
      'crocs',
    ],
  },
  walking: {
    expandsTo: [
      'walking shoes',
      'running shoes',
      'sports shoes',
      'sneakers',
      'flats',
      'sandals',
      'skechers',
      'nike',
      'adidas',
      'puma',
      'reebok',
    ],
  },
  walk: {
    expandsTo: ['walking shoes', 'sneakers', 'sports shoes', 'flats', 'sandals'],
  },
  shoes: {
    expandsTo: [
      'shoes',
      'sneakers',
      'running shoes',
      'sports shoes',
      'formal shoes',
      'casual shoes',
      'heels',
      'flats',
      'sandals',
      'footwear',
    ],
  },
  footwear: {
    expandsTo: ['shoes', 'sneakers', 'sandals', 'heels', 'flats', 'footwear'],
  },
  clothes: {
    expandsTo: [
      'shirt',
      't-shirt',
      'polo',
      'dress',
      'kurti',
      'kurta',
      'jeans',
      'trousers',
      'shorts',
      'frock',
      'saree',
      'top',
      'skirt',
      'jacket',
      'fashion',
    ],
  },
  clothing: {
    expandsTo: [
      'shirt',
      't-shirt',
      'dress',
      'kurti',
      'jeans',
      'trousers',
      'shorts',
      'frock',
      'top',
      'skirt',
    ],
  },
  outfit: {
    expandsTo: [
      'dress',
      'suit',
      'saree',
      'kurti',
      'kurta',
      'ethnic',
      'shirt',
      'jeans',
      'ethnic suit set',
    ],
  },
  summer: {
    expandsTo: [
      'summer wear',
      't-shirt',
      'polo',
      'shorts',
      'dress',
      'frock',
      'kurti',
      'sandals',
      'cotton',
      'linen',
      'chiffon',
      'georgette',
      'sunglasses',
    ],
    excludeIfContains: ['winter', 'fleece', 'quilted', 'wool'],
  },
  hot: {
    expandsTo: ['summer wear', 'cotton', 'linen', 'shorts', 't-shirt', 'sandals'],
    excludeIfContains: ['winter', 'fleece', 'quilted'],
  },
  winter: {
    expandsTo: [
      'winter wear',
      'winter jacket',
      'jacket',
      'fleece',
      'quilted',
      'wool',
      'warm clothes',
      'cold weather',
    ],
  },
  cold: {
    expandsTo: ['winter wear', 'winter jacket', 'jacket', 'fleece', 'warm clothes'],
  },
  office: {
    expandsTo: [
      'formal shirt',
      'formal trousers',
      'blazer',
      'suit',
      'formal shoes',
      'office wear',
      'watch',
      'belt',
    ],
  },
  work: {
    expandsTo: [
      'formal shirt',
      'formal trousers',
      'blazer',
      'formal shoes',
      'office wear',
      'laptop bag',
    ],
  },
  formal: {
    expandsTo: ['formal shirt', 'formal trousers', 'blazer', 'suit', 'formal shoes'],
  },
  party: {
    expandsTo: [
      'party dress',
      'dress',
      'blazer',
      'heels',
      'clutch',
      'evening bag',
      'necklace',
      'earrings',
      'saree',
    ],
  },
  wedding: {
    expandsTo: [
      'saree',
      'ethnic',
      'suit',
      'kurta',
      'bangles',
      'necklace',
      'heels',
      'clutch',
    ],
  },
  festive: {
    expandsTo: ['saree', 'kurti', 'kurta', 'ethnic', 'bangles', 'necklace'],
  },
  gym: {
    expandsTo: [
      'running shoes',
      'sports shoes',
      'athletic shoes',
      'leggings',
      'shorts',
      't-shirt',
      'gym footwear',
    ],
  },
  workout: {
    expandsTo: [
      'running shoes',
      'sports shoes',
      'leggings',
      'shorts',
      't-shirt',
      'athleisure',
    ],
  },
  travel: {
    expandsTo: ['backpack', 'travel duffel', 'luggage', 'sunglasses', 'sneakers'],
  },
  college: {
    expandsTo: ['backpack', 'laptop bag', 'jeans', 't-shirt', 'sneakers'],
  },
  gift: {
    expandsTo: [
      'watch',
      'necklace',
      'earrings',
      'bracelet',
      'ring',
      'sunglasses',
      'wallet',
      'handbag',
      'clutch',
    ],
  },
};

function getAllowedTypos(len: number): number {
  if (len <= 2) {
    return 0;
  }
  if (len <= 5) {
    return 1;
  }
  return 2;
}

function scoreDirectOrFuzzyToken(token: string, words: string[]): number {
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
 * Combines intent/concept expansion with typo-tolerant fuzzy matching
 * to rank products by semantic relevance to natural-language queries.
 */
export function semanticSearchProducts(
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

  // Resolve semantic concept expansions & seasonal/contextual exclusions
  const tokenExpansions = tokens.map(token => {
    const rule = SEMANTIC_CONCEPTS[token];
    return {
      token,
      expandsTo: rule ? rule.expandsTo : [],
      excludeIfContains: rule?.excludeIfContains || [],
    };
  });

  const hasExclusions = tokenExpansions.some(
    t => t.excludeIfContains.length > 0,
  );

  const scored: Array<{product: SearchableProduct; score: number}> = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    // Exclude seasonal/contextual mismatches only when query has exclusions
    if (hasExclusions) {
      let excluded = false;
      for (let t = 0; t < tokenExpansions.length; t++) {
        const excludes = tokenExpansions[t].excludeIfContains;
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

    let totalScore = 0;
    let matchedTokenCount = 0;

    if (item.nameLower.includes(normalized)) {
      totalScore += item.nameLower.startsWith(normalized) ? 140 : 100;
    }

    const nameWords = item.nameLower.split(' ');
    const brandWords = item.brandLower.split(' ');
    const keywordWords = item.keywordsLower;

    for (let t = 0; t < tokenExpansions.length; t++) {
      const {token, expandsTo} = tokenExpansions[t];

      // 1. Semantic concept / intent match (fast string checks)
      let conceptBest = 0;
      for (let c = 0; c < expandsTo.length; c++) {
        const phrase = expandsTo[c];
        if (item.nameLower.includes(phrase)) {
          conceptBest = Math.max(conceptBest, 75);
        } else if (item.keywordsLower.some(k => k.includes(phrase))) {
          conceptBest = Math.max(conceptBest, 65);
        } else if (item.descriptionLower.includes(phrase)) {
          conceptBest = Math.max(conceptBest, 55);
        } else if (item.categoryLower.includes(phrase)) {
          conceptBest = Math.max(conceptBest, 50);
        } else if (item.brandLower.includes(phrase)) {
          conceptBest = Math.max(conceptBest, 50);
        }
      }

      // 2. Direct / fuzzy match (only run Levenshtein when token isn't an expanded concept)
      let directBest = 0;
      if (conceptBest < 75 && expandsTo.length === 0) {
        const descScore =
          token.length >= 3 && item.descriptionLower.includes(token) ? 45 : 0;
        directBest = Math.max(
          scoreDirectOrFuzzyToken(token, nameWords),
          scoreDirectOrFuzzyToken(token, brandWords) * 0.95,
          scoreDirectOrFuzzyToken(token, keywordWords) * 0.85,
          descScore,
        );
      }

      const tokenScore = Math.max(directBest, conceptBest);
      if (tokenScore > 0) {
        matchedTokenCount++;
        totalScore += tokenScore;
      }
    }

    // Require at least 1 meaningful concept/token match; reward multi-intent coverage
    if (matchedTokenCount > 0) {
      if (tokens.length > 1) {
        totalScore += (matchedTokenCount / tokens.length) * 60;
      }
      scored.push({product: item, score: totalScore});
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(entry => entry.product);
}

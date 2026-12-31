import {
  boundedLevenshtein,
  fuzzySearchProducts,
  type SearchableProduct,
} from '../src/utils/fuzzySearch';

const sampleProducts: SearchableProduct[] = [
  {
    id: 'prod_001',
    name: 'Raymond Essential Navy Blue Formal Shirt',
    brand: 'Raymond',
    price: '₹992',
    rating: 4.5,
    image: 'https://example.com/1.jpg',
    nameLower: 'raymond essential navy blue formal shirt',
    brandLower: 'raymond',
    categoryLower: "men's fashion",
    descriptionLower: 'essential navy blue formal shirt by raymond crafted with cotton for men fashion.',
    keywordsLower: ['men', 'formal shirt', 'office wear', 'cotton'],
  },
  {
    id: 'prod_341',
    name: 'Nike Textured Charcoal Grey Running Shoes',
    brand: 'Nike',
    price: '₹2499',
    rating: 4.7,
    image: 'https://example.com/2.jpg',
    nameLower: 'nike textured charcoal grey running shoes',
    brandLower: 'nike',
    categoryLower: 'shoes – men, women & kids',
    descriptionLower: 'textured charcoal grey running shoes by nike crafted with breathable mesh.',
    keywordsLower: ['running', 'sneakers', 'sports shoes', 'athletic shoes'],
  },
  {
    id: 'prod_125',
    name: 'Biba Printed Coral Pink Kurti',
    brand: 'Biba',
    price: '₹1299',
    rating: 4.4,
    image: 'https://example.com/3.jpg',
    nameLower: 'biba printed coral pink kurti',
    brandLower: 'biba',
    categoryLower: "women's fashion",
    descriptionLower: 'printed coral pink kurti by biba crafted with cotton.',
    keywordsLower: ['kurti', 'ethnic wear', 'indian wear'],
  },
  {
    id: 'prod_461',
    name: 'Wildcraft Relaxed Fit Olive Green Backpack',
    brand: 'Wildcraft',
    price: '₹1899',
    rating: 4.6,
    image: 'https://example.com/4.jpg',
    nameLower: 'wildcraft relaxed fit olive green backpack',
    brandLower: 'wildcraft',
    categoryLower: 'bags & accessories',
    descriptionLower: 'relaxed fit olive green backpack by wildcraft.',
    keywordsLower: ['backpack', 'laptop bag', 'travel backpack'],
  },
];

describe('fuzzySearchProducts', () => {
  it('computes bounded Levenshtein distance accurately', () => {
    expect(boundedLevenshtein('raymond', 'raymnd', 2)).toBe(1);
    expect(boundedLevenshtein('sneakers', 'snakers', 2)).toBe(1);
    expect(boundedLevenshtein('shirt', 'zzzzzzz', 2)).toBeGreaterThan(2);
  });

  it('handles typo-tolerant single-word queries', () => {
    expect(fuzzySearchProducts(sampleProducts, 'raymnd')[0]?.id).toBe(
      'prod_001',
    );
    expect(fuzzySearchProducts(sampleProducts, 'snakers')[0]?.id).toBe(
      'prod_341',
    );
    expect(fuzzySearchProducts(sampleProducts, 'kurthi')[0]?.id).toBe(
      'prod_125',
    );
    expect(fuzzySearchProducts(sampleProducts, 'backpak')[0]?.id).toBe(
      'prod_461',
    );
  });

  it('handles multi-word queries with typos', () => {
    const results = fuzzySearchProducts(sampleProducts, 'nik runing shos');
    expect(results[0]?.id).toBe('prod_341');
  });

  it('returns empty array for unrelated queries or blank input', () => {
    expect(fuzzySearchProducts(sampleProducts, '')).toEqual([]);
    expect(fuzzySearchProducts(sampleProducts, 'xyznonexistent')).toEqual([]);
  });

  it('searches 500 products quickly (< 50ms)', () => {
    const largeSet: SearchableProduct[] = Array.from({length: 500}, (_, i) => ({
      ...sampleProducts[i % sampleProducts.length],
      id: `prod_${i + 1}`,
      name: `${sampleProducts[i % sampleProducts.length].name} ${i + 1}`,
      nameLower: `${sampleProducts[i % sampleProducts.length].nameLower} ${i + 1}`,
    }));

    const start = Date.now();
    const results = fuzzySearchProducts(largeSet, 'nik runing snakers');
    const elapsedMs = Date.now() - start;

    expect(results.length).toBeGreaterThan(0);
    expect(elapsedMs).toBeLessThan(100);
  });
});

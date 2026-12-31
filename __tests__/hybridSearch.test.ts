import {type SearchableProduct} from '../src/utils/fuzzySearch';
import {hybridSearchProducts} from '../src/utils/hybridSearch';

const catalog: SearchableProduct[] = [
  {
    id: 'prod_341',
    name: 'Skechers Relaxed Fit Navy Blue Sports Shoes',
    brand: 'Skechers',
    price: '₹2999',
    rating: 4.7,
    image: 'https://example.com/walk.jpg',
    nameLower: 'skechers relaxed fit navy blue sports shoes',
    brandLower: 'skechers',
    categoryLower: 'shoes – men, women & kids',
    descriptionLower:
      'relaxed fit navy blue sports shoes by skechers crafted with breathable mesh for women fashion.',
    keywordsLower: ['sports shoes', 'training shoes', 'walking shoes'],
  },
  {
    id: 'prod_001',
    name: 'Basic Solid Ivory White T-Shirt',
    brand: 'Basic',
    price: '₹599',
    rating: 4.3,
    image: 'https://example.com/tshirt.jpg',
    nameLower: 'basic solid ivory white t-shirt',
    brandLower: 'basic',
    categoryLower: "men's fashion",
    descriptionLower:
      'solid ivory white t-shirt by basic crafted with combed cotton for men fashion.',
    keywordsLower: ['t-shirt', 'tee', 'everyday wear', 'summer wear'],
  },
  {
    id: 'prod_200',
    name: 'ONLY Classic Charcoal Grey Winter Jacket',
    brand: 'ONLY',
    price: '₹3999',
    rating: 4.5,
    image: 'https://example.com/winter.jpg',
    nameLower: 'only classic charcoal grey winter jacket',
    brandLower: 'only',
    categoryLower: "women's fashion",
    descriptionLower:
      'classic charcoal grey winter jacket by only crafted with fleece for women fashion.',
    keywordsLower: ['winter wear', 'jacket', 'warm clothes', 'outerwear'],
  },
  {
    id: 'prod_010',
    name: 'Raymond Tailored Charcoal Grey Formal Shirt',
    brand: 'Raymond',
    price: '₹1899',
    rating: 4.6,
    image: 'https://example.com/formal.jpg',
    nameLower: 'raymond tailored charcoal grey formal shirt',
    brandLower: 'raymond',
    categoryLower: "men's fashion",
    descriptionLower:
      'tailored charcoal grey formal shirt by raymond crafted with oxford cotton for men fashion.',
    keywordsLower: ['formal shirt', 'office wear', 'work shirt'],
  },
  {
    id: 'prod_150',
    name: 'Biba Printed Maroon Saree',
    brand: 'Biba',
    price: '₹3499',
    rating: 4.8,
    image: 'https://example.com/saree.jpg',
    nameLower: 'biba printed maroon saree',
    brandLower: 'biba',
    categoryLower: "women's fashion",
    descriptionLower:
      'printed maroon saree by biba crafted with pure silk for women fashion.',
    keywordsLower: ['saree', 'festive wear', 'wedding wear', 'traditional'],
  },
];

describe('hybridSearchProducts', () => {
  it('ranks exact brand/product matches first for relevance', () => {
    const results = hybridSearchProducts(catalog, 'raymond formal shirt');
    expect(results[0]?.id).toBe('prod_010');
  });

  it('handles product & brand typos ("raymnd", "snakers")', () => {
    expect(hybridSearchProducts(catalog, 'raymnd')[0]?.id).toBe('prod_010');
    expect(hybridSearchProducts(catalog, 'skchers')[0]?.id).toBe('prod_341');
  });

  it('handles natural-language queries ("comfortable shoes for walking", "clothes for summer")', () => {
    expect(
      hybridSearchProducts(catalog, 'comfortable shoes for walking')[0]?.id,
    ).toBe('prod_341');

    const summerIds = hybridSearchProducts(catalog, 'clothes for summer').map(
      r => r.id,
    );
    expect(summerIds).toContain('prod_001');
    expect(summerIds).not.toContain('prod_200');
  });

  it('combines typo tolerance with semantic intent ("sumer clothes", "weding outfit")', () => {
    const summerTypoIds = hybridSearchProducts(catalog, 'sumer clothes').map(
      r => r.id,
    );
    expect(summerTypoIds).toContain('prod_001');
    expect(summerTypoIds).not.toContain('prod_200');

    expect(hybridSearchProducts(catalog, 'weding outfit')[0]?.id).toBe(
      'prod_150',
    );
  });

  it('searches 500 products quickly (< 50ms)', () => {
    const largeSet: SearchableProduct[] = Array.from({length: 500}, (_, i) => ({
      ...catalog[i % catalog.length],
      id: `prod_${i + 1}`,
      name: `${catalog[i % catalog.length].name} ${i + 1}`,
      nameLower: `${catalog[i % catalog.length].nameLower} ${i + 1}`,
    }));

    const start = Date.now();
    const results = hybridSearchProducts(
      largeSet,
      'comfrtable shoes for walkng',
    );
    const elapsedMs = Date.now() - start;

    expect(results.length).toBeGreaterThan(0);
    expect(elapsedMs).toBeLessThan(50);
  });
});

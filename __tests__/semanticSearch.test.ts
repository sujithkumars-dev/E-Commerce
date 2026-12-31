import {type SearchableProduct} from '../src/utils/fuzzySearch';
import {semanticSearchProducts} from '../src/utils/semanticSearch';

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

describe('semanticSearchProducts', () => {
  it('finds comfortable walking footwear for "comfortable shoes for walking"', () => {
    const results = semanticSearchProducts(
      catalog,
      'comfortable shoes for walking',
    );
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.id).toBe('prod_341');
  });

  it('finds summer clothing and excludes winter fleece for "clothes for summer"', () => {
    const results = semanticSearchProducts(catalog, 'clothes for summer');
    const ids = results.map(r => r.id);
    expect(ids).toContain('prod_001');
    expect(ids).not.toContain('prod_200');
  });

  it('finds formal attire for "office wear"', () => {
    const results = semanticSearchProducts(catalog, 'office wear');
    expect(results[0]?.id).toBe('prod_010');
  });

  it('finds wedding/festive attire for "wedding outfit"', () => {
    const results = semanticSearchProducts(catalog, 'wedding outfit');
    expect(results[0]?.id).toBe('prod_150');
  });

  it('still supports typo-tolerant queries like "raymnd"', () => {
    const results = semanticSearchProducts(catalog, 'raymnd');
    expect(results[0]?.id).toBe('prod_010');
  });

  it('searches 500 products quickly (< 50ms)', () => {
    const largeSet: SearchableProduct[] = Array.from({length: 500}, (_, i) => ({
      ...catalog[i % catalog.length],
      id: `prod_${i + 1}`,
      name: `${catalog[i % catalog.length].name} ${i + 1}`,
      nameLower: `${catalog[i % catalog.length].nameLower} ${i + 1}`,
    }));

    const start = Date.now();
    const results = semanticSearchProducts(
      largeSet,
      'comfortable shoes for walking',
    );
    const elapsedMs = Date.now() - start;

    expect(results.length).toBeGreaterThan(0);
    expect(elapsedMs).toBeLessThan(50);
  });
});

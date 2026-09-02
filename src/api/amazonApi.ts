const BASE_URL =
  'https://real-time-amazon-data.p.rapidapi.com';

export const getPromoProducts = async () => {
  const response = await fetch(
    `${BASE_URL}/promo-code-details?promo_code=AZDIA7AYE39P2&country=US`,
    {
      method: 'GET',
      headers: {
        'x-rapidapi-key': 'c1be4f6c88msh3209cceaa4e8ba7p18df75jsn54ad6f031cc5',
        'x-rapidapi-host': 'real-time-amazon-data.p.rapidapi.com',
      },
    },
  );

  if (!response.ok) {
    throw new Error('Failed to fetch promo products');
  }

  const data = await response.json();

  return data;
};
export const getProductOffers = async () => {
  const response = await fetch(
    `${BASE_URL}/product-offers?asin=B09SM24S8C&country=US&limit=100&page=1`,
    {
      method: 'GET',
      headers: {
        'x-rapidapi-key': 'c1be4f6c88msh3209cceaa4e8ba7p18df75jsn54ad6f031cc5',
        'x-rapidapi-host': 'real-time-amazon-data.p.rapidapi.com',
      },
    },
  );

  if (!response.ok) {
    throw new Error('Failed to fetch product offers');
  }

  const data = await response.json();

  return data;
};
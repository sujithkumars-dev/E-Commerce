const BASE_URL = 'https://fakestoreapi.com';


// Get all products
export const getProducts = async () => {
  const response = await fetch(
    `${BASE_URL}/products`,
  );

  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }

  const data = await response.json();

  return data;
};


// Get products by category
export const getProductsByCategory = async (
  category: string,
) => {
  const response = await fetch(
    `${BASE_URL}/products/category/${category}`,
  );

  if (!response.ok) {
    throw new Error(
      'Failed to fetch category products',
    );
  }

  const data = await response.json();

  return data;
};
export const getProductsById = async (
  id: number,
) => {
  const response = await fetch(
    `${BASE_URL}/products/${id}`,
  );

  if (!response.ok) {
    throw new Error(
      'Failed to fetch product',
    );
  }

  const data = await response.json();

  return data;
};
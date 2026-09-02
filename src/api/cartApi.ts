// const BASE_URL = 'https://fakestoreapi.com';


// // Get all carts
// export const getCarts = async () => {
//   const response = await fetch(
//     `${BASE_URL}/carts`,
//   );

//   if (!response.ok) {
//     throw new Error(
//       'Failed to fetch carts',
//     );
//   }

//   const data = await response.json();

//   return data;
// };


// // Add a new cart
// export const addCart = async (
//   userId: number,
//   products: {
//     productId: number;
//     quantity: number;
//   }[],
// ) => {
//   const response = await fetch(
//     `${BASE_URL}/carts`,
//     {
//       method: 'POST',

//       headers: {
//         'Content-Type':
//           'application/json',
//       },

//       body: JSON.stringify({
//         userId,
//         products,
//       }),
//     },
//   );

//   if (!response.ok) {
//     throw new Error(
//       'Failed to add cart',
//     );
//   }

//   const data =
//     await response.json();

//   return data;
// };
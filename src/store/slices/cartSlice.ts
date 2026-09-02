// import {
//   createSlice,
//   createAsyncThunk,
// } from '@reduxjs/toolkit';

// import {
//   getCarts,
//   addCart,
// } from '../../api/cartApi';


// // Cart product type
// export type CartProduct = {
//   id:  undefined;
//   price: number;
//   category: string;
//   title: string;
//   image: string | undefined;
//   productId: number;
//   quantity: number;
// };
// export type CartProductRequest = {
//   productId: number;
//   quantity: number;
// };


// // Cart type
// export type Cart = {
//   title: string;
//   price: number;
//   category: string;
//   id: number;
//   userId: number;
//   date: string;
//   image:string;
//   products: CartProduct[];
// };


// // Redux state
// type CartState = {
//   [x: string]: any;
//   carts: Cart[];
//   loading: boolean;
//   error: string | null;
// };


// // Initial state
// const initialState: CartState = {
//   carts: [],
//   loading: false,
//   error: null,
// };


// // Get all carts
// export const fetchCarts =
//   createAsyncThunk(
//     'cart/fetchCarts',

//     async () => {
//       const data =
//         await getCarts();

//       return data;
//     },
//   );


// // Add new cart
// export const createCart =
//   createAsyncThunk(
//     'cart/createCart',

//     async ({
//       userId,
//       products,
//     }: {
//       userId: number;
//       products: CartProductRequest[];  
//     }) => {

//       const data =
//         await addCart(
//           userId,
//           products,
//         );

//       return data;
//     },
//   );


// const cartSlice = createSlice({

//   name: 'cart',

//   initialState,

//   reducers: {},

//   extraReducers: builder => {

//     // -----------------------
//     // GET ALL CARTS
//     // -----------------------

//     builder.addCase(
//       fetchCarts.pending,
//       state => {

//         state.loading = true;
//         state.error = null;

//       },
//     );


//     builder.addCase(
//       fetchCarts.fulfilled,
//       (state, action) => {

//         state.loading = false;
//         state.carts =
//           action.payload;

//       },
//     );


//     builder.addCase(
//       fetchCarts.rejected,
//       (state, action) => {

//         state.loading = false;

//         state.error =
//           action.error.message ||
//           'Something went wrong';

//       },
//     );


//     // -----------------------
//     // CREATE CART
//     // -----------------------

//     builder.addCase(
//       createCart.pending,
//       state => {

//         state.loading = true;
//         state.error = null;

//       },
//     );


//     builder.addCase(
//       createCart.fulfilled,
//       (state, action) => {

//         state.loading = false;

//         state.carts.push(
//           action.payload,
//         );

//       },
//     );


//     builder.addCase(
//       createCart.rejected,
//       (state, action) => {

//         state.loading = false;

//         state.error =
//           action.error.message ||
//           'Something went wrong';

//       },
//     );

//   },

// });


// export default cartSlice.reducer;
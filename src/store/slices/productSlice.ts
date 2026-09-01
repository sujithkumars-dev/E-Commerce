import {
  createSlice,
  createAsyncThunk,
} from '@reduxjs/toolkit';

import {
  getProducts,
  getProductsByCategory,
  getProductsById
} from '../../api/productApi';


// Initial Redux state
type ProductState = {
  products: Product[];
  loading: boolean;
  error: string | null;
  selectedProduct: Product | null;
};

const initialState: ProductState = {
  products: [],
  selectedProduct: null,
  loading: false,
  error: null,
};
export type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
};

// Get all products
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',

  async () => {
    const data = await getProducts();

    return data;
  },
);


// Get products by category
export const fetchProductsByCategory =
  createAsyncThunk(
    'products/fetchProductsByCategory',

    async (category: string) => {
      const data =
        await getProductsByCategory(category);

      return data;
    },
  );
export const fetchProductById =
  createAsyncThunk(
    'products/fetchProductById',

    async (id: number) => {

      const data =
        await getProductsById(id);

      return data;
    },
  );


const productSlice = createSlice({

  name: 'products',

  initialState,

  reducers: {},


  extraReducers: builder => {

    // -----------------------------
    // Get all products
    // -----------------------------

    builder.addCase(
      fetchProducts.pending,
      state => {
        state.loading = true;
        state.error = null;
      },
    );

    builder.addCase(
      fetchProducts.fulfilled,
      (state, action) => {
        state.loading = false;
        state.products = action.payload;
      },
    );

    builder.addCase(
      fetchProducts.rejected,
      (state, action) => {
        state.loading = false;
        state.error =
          action.error.message ||
          'Something went wrong';
      },
    );


    // -----------------------------
    // Get category products
    // -----------------------------

    builder.addCase(
      fetchProductsByCategory.pending,
      state => {
        state.loading = true;
        state.error = null;
      },
    );

    builder.addCase(
      fetchProductsByCategory.fulfilled,
      (state, action) => {
        state.loading = false;
        state.products = action.payload;
      },
    );

    builder.addCase(
      fetchProductsByCategory.rejected,
      (state, action) => {
        state.loading = false;
        state.error =
          action.error.message ||
          'Something went wrong';
      },
    );
    builder.addCase(
  fetchProductById.pending,
  state => {
    state.loading = true;
    state.error = null;
  },
);

builder.addCase(
  fetchProductById.fulfilled,
  (state, action) => {
    state.loading = false;
    state.selectedProduct = action.payload;
  },
);

builder.addCase(
  fetchProductById.rejected,
  (state, action) => {
    state.loading = false;
    state.error =
      action.error.message ||
      'Something went wrong';
  },
);
  },
});


export default productSlice.reducer;
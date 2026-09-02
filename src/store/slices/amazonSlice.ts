import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {getProductOffers, getPromoProducts} from '../../api/amazonApi';




type AmazonProduct = {
  asin: string;
  product_title: string;
  product_price: string;
  product_url: string;
  product_star_rating: string;
  product_num_ratings: number;
  product_photo: string;
  product_availability: string;
};
type ProductOffer = {
  product_price: string;
  product_original_price: string | null;
  product_condition: string;
  ships_from: string;
  seller: string;
  seller_id: string;
  seller_link: string;
  seller_star_rating: string;
  seller_star_rating_info: string;
  currency: string;
  delivery_price: string | null;
  delivery_time: string | null;
};

type AmazonState = {
  products: AmazonProduct[];

  promoTitle: string;
  discountPercentage: string;
  isPromoAvailable: boolean;

  offers: ProductOffer[];

  loading: boolean;
  error: string | null;
};



const initialState: AmazonState = {
  products: [],

  promoTitle: '',
  discountPercentage: '',
  isPromoAvailable: false,

  offers: [],

  loading: false,
  error: null,
};



export const fetchPromoProducts = createAsyncThunk(
  'amazon/fetchPromoProducts',
  async () => {
    const response = await getPromoProducts();

    return response;
  },
); 

export const fetchProductOffers = createAsyncThunk(
  'amazon/fetchProductOffers',
  async () => {
    const response = await getProductOffers();

    return response;
  },
);



const amazonSlice = createSlice({
  name: 'amazon',
  initialState,
  reducers: {},

  extraReducers: builder => {
    builder
      .addCase(fetchPromoProducts.pending, state => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchPromoProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data.products;
        state.promoTitle = action.payload.data.promo_title;
        state.discountPercentage =
          action.payload.data.discount_percentage;
        state.isPromoAvailable =
          action.payload.data.is_promo_available;
      })

      .addCase(fetchPromoProducts.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.error.message || 'Something went wrong';
      })

      // Product Offers
        .addCase(fetchProductOffers.pending, state => {
            state.loading = true;
            state.error = null;
        })

        .addCase(fetchProductOffers.fulfilled, (state, action) => {
            state.loading = false;

            state.offers = action.payload.data.product_offers;
        })

        .addCase(fetchProductOffers.rejected, (state, action) => {
            state.loading = false;

            state.error =
                action.error.message ||
                'Failed to fetch product offers';
        });
  },
});


export default amazonSlice.reducer;
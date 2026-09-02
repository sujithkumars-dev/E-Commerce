import {configureStore} from '@reduxjs/toolkit';

import productReducer from './slices/productSlice';
import amazonReducer from './slices/amazonSlice';

export const store = configureStore({
  reducer: {
    products: productReducer,
    amazon : amazonReducer,
  },
});

export type RootState = ReturnType<
  typeof store.getState
>;

export type AppDispatch = typeof store.dispatch;
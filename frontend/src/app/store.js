import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/authSlice';
import cartReducer from '../features/cartSlice';
import foodReducer from '../features/foodSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    foods: foodReducer,
  },
});
export default store;

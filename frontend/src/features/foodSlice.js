import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// Async Thunks
export const fetchFoods = createAsyncThunk(
  'foods/fetchAll',
  async (queryParams, thunkAPI) => {
    try {
      const response = await api.get('/foods', { params: queryParams });
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  error: null,
  filters: {
    search: '',
    category: '',
    foodType: '',
    minPrice: '',
    maxPrice: '',
    rating: '',
    sort: '-createdAt',
  },
};

const foodSlice = createSlice({
  name: 'foods',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFoods.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFoods.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchFoods.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setFilters, resetFilters } = foodSlice.actions;
export default foodSlice.reducer;

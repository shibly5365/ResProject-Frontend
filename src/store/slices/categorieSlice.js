import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

// Fetch categories
export const fetchCategories = createAsyncThunk(
  "customer/categories",
  async (_, thunkApi) => {
    try {
      const state = thunkApi.getState();
      const selectedRestaurant = state.restaurantDetails?.restaurant;

      const restaurantId = selectedRestaurant?.publicId;

      console.log("SELECTED RESTAURANT:", selectedRestaurant);
      console.log("RESTAURANT PUBLIC ID:", restaurantId);

      if (!restaurantId) {
        return thunkApi.rejectWithValue({
          message: "Please select a restaurant first.",
        });
      }

      const res = await axiosClient.get("/menu/customer/categories", {
        headers: {
          "X-Restaurant-Id": restaurantId,
        },
      });

      // The backend currently returns an array directly.
      const categories = Array.isArray(res.data)
        ? res.data
        : (res.data?.results ?? res.data?.categories ?? []);

      return categories;
    } catch (err) {
      return thunkApi.rejectWithValue({
        message:
          err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Failed to fetch categories",
        status: err.response?.status,
      });
    }
  },
);

const categoriesSlice = createSlice({
  name: "categories",
  initialState: {
    categories: [],
    loading: false,
    error: null,
    fetched: false,
  },
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
        state.fetched = true;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.fetched = true;
      });
  },
});

export default categoriesSlice.reducer;

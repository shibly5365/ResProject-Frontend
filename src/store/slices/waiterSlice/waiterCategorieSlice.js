import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../../api/axiosClient";

// Fetch categories

export const fetchWaiterCategories = createAsyncThunk(
  "customer/categories",
  async (_, thunkApi) => {
    try {
      const res = await axiosClient.get("/menu/waiter/categories");
      const categories = Array.isArray(res.data)
        ? res.data
        : res.data?.results ??
          res.data?.categories ??
          [];


      return categories;
    } catch (err) {
      console.error(
        "Fetch waiter categories failed:",
        err.response?.data || err.message
      );

      return thunkApi.rejectWithValue(
        err.response?.data || {
          message: "Failed to fetch categories",
        }
      );
    }
  }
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
      .addCase(fetchWaiterCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWaiterCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
        state.fetched = true;
      })
      .addCase(fetchWaiterCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.fetched = true;
      });
  },
});

export default categoriesSlice.reducer;

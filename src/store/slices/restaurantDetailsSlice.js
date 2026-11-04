import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

// ============================================================
// FETCH ALL RESTAURANTS
// ============================================================

export const fetchRestaurants = createAsyncThunk(
  "restaurants/fetchAll",

  async (_, thunkApi) => {
    try {
      const res = await axiosClient.get("/auth/customer/restaurant-details", {
        params: {
          page: 1,
          limit: 20,
        },
      });

      return res.data;
    } catch (err) {
      console.error("ALL RESTAURANTS ERROR:", err.response?.data || err);

      return thunkApi.rejectWithValue(
        err.response?.data?.error ||
          err.message ||
          "Failed to fetch restaurants",
      );
    }
  },
);

export const fetchRestaurantDetails = createAsyncThunk(
  "restaurants/fetchDetails",
  async (restaurantId, thunkApi) => {
    try {
      if (!restaurantId) {
        return thunkApi.rejectWithValue("Restaurant ID missing");
      }

      const res = await axiosClient.get(`/auth/restaurants/${restaurantId}`);
      return res.data;
    } catch (err) {
      return thunkApi.rejectWithValue(
        err.response?.data?.error ||
          err.message ||
          "Failed to fetch restaurant details",
      );
    }
  },
);

// ============================================================
// INITIAL STATE
// ============================================================

const initialState = {
  restaurants: [],
  restaurant: JSON.parse(localStorage.getItem("restaurant") || "null"),
  pagination: null,

  loading: false,
  error: null,
  fetched: false,
  detailsLoading: false,
  detailsError: null,
  detailsRestaurantId: null,
};

// ============================================================
// SLICE
// ============================================================

const restaurantSlice = createSlice({
  name: "restaurants",

  initialState,

  reducers: {
    resetRestaurants: () => initialState,
    selectRestaurant: (state, action) => {
      state.restaurant = action.payload;
      localStorage.setItem("restaurant", JSON.stringify(action.payload));
    },
  },

  extraReducers: (builder) => {
    builder

      // --------------------------------------------------------
      // PENDING
      // --------------------------------------------------------

      .addCase(fetchRestaurants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // --------------------------------------------------------
      // SUCCESS
      // --------------------------------------------------------

      .addCase(fetchRestaurants.fulfilled, (state, action) => {
        state.loading = false;
        state.fetched = true;
        state.error = null;

        state.restaurants =
          action.payload?.results ?? action.payload?.data ?? [];

        state.pagination = {
          count: action.payload?.count ?? 0,
          next: action.payload?.next ?? null,
          previous: action.payload?.previous ?? null,
        };
      })

      // --------------------------------------------------------
      // ERROR
      // --------------------------------------------------------

      .addCase(fetchRestaurants.rejected, (state, action) => {
        state.loading = false;
        state.fetched = false;

        state.error = action.payload || "Failed to fetch restaurants";
      })
      .addCase(fetchRestaurantDetails.pending, (state, action) => {
        state.detailsLoading = true;
        state.detailsError = null;
        state.detailsRestaurantId = action.meta.arg;
      })
      .addCase(fetchRestaurantDetails.fulfilled, (state, action) => {
        if (state.detailsRestaurantId !== action.meta.arg) return;
        state.detailsLoading = false;
        state.restaurant = action.payload;
        localStorage.setItem("restaurant", JSON.stringify(action.payload));
      })
      .addCase(fetchRestaurantDetails.rejected, (state, action) => {
        if (state.detailsRestaurantId !== action.meta.arg) return;
        state.detailsLoading = false;
        state.detailsError =
          action.payload || "Failed to fetch restaurant details";
      });
  },
});

// ============================================================
// EXPORTS
// ============================================================

export const { resetRestaurants, selectRestaurant } = restaurantSlice.actions;

export default restaurantSlice.reducer;

// ============================================================
// SELECTORS
// ============================================================

export const selectRestaurants = (state) => state.restaurantDetails.restaurants;

export const selectSelectedRestaurant = (state) =>
  state.restaurantDetails.restaurant;

export const selectRestaurantsLoading = (state) =>
  state.restaurantDetails.loading;

export const selectRestaurantsError = (state) => state.restaurantDetails.error;

export const selectRestaurantsFetched = (state) =>
  state.restaurantDetails.fetched;

export const selectRestaurantsPagination = (state) =>
  state.restaurantDetails.pagination;

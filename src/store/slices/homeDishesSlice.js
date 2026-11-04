import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

/* =========================================================
   RESTAURANT HELPERS
========================================================= */

const getSelectedRestaurantId = (state) => {
  const restaurant =
    state.restaurantDetails?.restaurant ??
    state.restaurants?.restaurant ??
    state.selectedRestaurant?.restaurant ??
    state.selectedRestaurant ??
    null;

  const restaurantId =
    restaurant?.publicId ??
    restaurant?.public_id ??
    null;

  return typeof restaurantId === "string" && restaurantId.trim()
    ? restaurantId.trim()
    : null;
};

const getRestaurantConfig = (restaurantId, config = {}) => ({
  
  ...config,
  headers: {
    ...config.headers,
    "X-Restaurant-Id": restaurantId,
  },
});

const getRequestError = (err, fallbackMessage) => {
  return (
    err.response?.data?.error ||
    err.response?.data?.message ||
    err.message ||
    fallbackMessage
  );
};

/* =========================================================
   SHARED DISH REQUEST
========================================================= */

const fetchHomeDishes = async (thunkApi, params, fallbackMessage) => {
  const state = thunkApi.getState();
  const restaurantId = getSelectedRestaurantId(state);

  if (!restaurantId) {
    return thunkApi.rejectWithValue(
      "Please select a restaurant before loading dishes.",
    );
  }

  try {
    const res = await axiosClient.get(
      "/menu/customer/dishes",
      getRestaurantConfig(restaurantId, { params }),
    );

    
    return {
      dishes: Array.isArray(res.data?.results) ? res.data.results : [],
      restaurantId,
    };
  } catch (err) {
    return thunkApi.rejectWithValue(getRequestError(err, fallbackMessage));
  }
};

/* =========================================================
   ASYNC THUNKS
========================================================= */

// Popular
export const fetchHomePopular = createAsyncThunk(
  "home/fetchPopular",
  async (_, thunkApi) => {
    return fetchHomeDishes(
      thunkApi,
      {
        is_popular: true,
        is_available: true,
        page_size: 6,
      },
      "Failed to fetch popular dishes.",
    );
  },
);

// Trending
export const fetchHomeTrending = createAsyncThunk(
  "home/fetchTrending",
  async (_, thunkApi) => {
    return fetchHomeDishes(
      thunkApi,
      {
        is_trending: true,
        is_available: true,
        ordering: "-priority",
        page_size: 6,
      },
      "Failed to fetch trending dishes.",
    );
  },
);

// Vegetarian
export const fetchHomeVeg = createAsyncThunk(
  "home/fetchVeg",
  async (_, thunkApi) => {
    return fetchHomeDishes(
      thunkApi,
      {
        is_veg: true,
        is_available: true,
        ordering: "-priority",
        page_size: 6,
      },
      "Failed to fetch vegetarian dishes.",
    );
  },
);

// Quick Bites
export const fetchHomeQuickBites = createAsyncThunk(
  "home/fetchQuickBites",
  async (_, thunkApi) => {
    return fetchHomeDishes(
      thunkApi,
      {
        is_quick_bites: true,
        is_available: true,
        ordering: "-priority",
        page_size: 6,
      },
      "Failed to fetch quick bites.",
    );
  },
);

// AI Recommendations
// Kept separate because its restaurant-scoping requirements
// depend on the implementation of your AI endpoint.
export const fetchAiRecommendations = createAsyncThunk(
  "home/fetchAiRecommendations",
  async (_, thunkApi) => {
    try {
      const res = await axiosClient.get("/ai/recommendations");
      return res.data;
    } catch (err) {
      return thunkApi.rejectWithValue(
        getRequestError(err, "Failed to fetch AI recommendations."),
      );
    }
  },
);

/* =========================================================
   INITIAL STATE
========================================================= */

const initialState = {
  popular: [],
  trending: [],
  veg: [],
  quickBites: [],

  recommendations: [],
  recommendationsLoading: false,
  recommendationsError: null,
  recommendationsFetched: false,

  loading: false,
  error: null,
  fetched: false,

  // Track the restaurant associated with the home dishes.
  dishesRestaurantId: null,
};

/* =========================================================
   SLICE
========================================================= */

const homeDishesSlice = createSlice({
  name: "homeDishes",
  initialState,

  reducers: {
    resetHomeDishes() {
      return initialState;
    },

    clearHomeDishesError(state) {
      state.error = null;
    },

    // Dispatch this when changing the selected restaurant.
    resetHomeDishesForRestaurantChange(state) {
      state.popular = [];
      state.trending = [];
      state.veg = [];
      state.quickBites = [];

      state.loading = false;
      state.error = null;
      state.fetched = false;
      state.dishesRestaurantId = null;

      // Recommendations are retained because their endpoint's
      // restaurant-scoping behavior has not been established.
    },
  },

  extraReducers: (builder) => {
    builder
      /* -----------------------------------------------
         POPULAR
      ------------------------------------------------ */
      .addCase(fetchHomePopular.fulfilled, (state, action) => {
        state.popular = action.payload.dishes;
        state.dishesRestaurantId = action.payload.restaurantId;
      })

      /* -----------------------------------------------
         TRENDING
      ------------------------------------------------ */
      .addCase(fetchHomeTrending.fulfilled, (state, action) => {
        state.trending = action.payload.dishes;
        state.dishesRestaurantId = action.payload.restaurantId;
      })

      /* -----------------------------------------------
         VEGETARIAN
      ------------------------------------------------ */
      .addCase(fetchHomeVeg.fulfilled, (state, action) => {
        state.veg = action.payload.dishes;
        state.dishesRestaurantId = action.payload.restaurantId;
      })

      /* -----------------------------------------------
         QUICK BITES
      ------------------------------------------------ */
      .addCase(fetchHomeQuickBites.fulfilled, (state, action) => {
        state.quickBites = action.payload.dishes;
        state.dishesRestaurantId = action.payload.restaurantId;
      })

      /* -----------------------------------------------
         AI RECOMMENDATIONS
      ------------------------------------------------ */
      .addCase(fetchAiRecommendations.pending, (state) => {
        state.recommendationsLoading = true;
        state.recommendationsError = null;
      })

      .addCase(fetchAiRecommendations.fulfilled, (state, action) => {
        state.recommendations = action.payload;
        state.recommendationsLoading = false;
        state.recommendationsFetched = true;
      })

      .addCase(fetchAiRecommendations.rejected, (state, action) => {
        state.recommendationsLoading = false;
        state.recommendationsError =
          action.payload || "Failed to fetch AI recommendations.";
      })

      /* -----------------------------------------------
         HOME DISH REQUEST LOADING / ERRORS
      ------------------------------------------------ */
      .addMatcher(
        (action) =>
          [
            fetchHomePopular.pending.type,
            fetchHomeTrending.pending.type,
            fetchHomeVeg.pending.type,
            fetchHomeQuickBites.pending.type,
          ].includes(action.type),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )

      .addMatcher(
        (action) =>
          [
            fetchHomePopular.fulfilled.type,
            fetchHomeTrending.fulfilled.type,
            fetchHomeVeg.fulfilled.type,
            fetchHomeQuickBites.fulfilled.type,
          ].includes(action.type),
        (state) => {
          state.loading = false;
          state.fetched = true;
        },
      )

      .addMatcher(
        (action) =>
          [
            fetchHomePopular.rejected.type,
            fetchHomeTrending.rejected.type,
            fetchHomeVeg.rejected.type,
            fetchHomeQuickBites.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.loading = false;
          state.error = action.payload || "Failed to fetch home dishes.";
        },
      );
  },
});

/* =========================================================
   EXPORTS
========================================================= */

export const {
  resetHomeDishes,
  clearHomeDishesError,
  resetHomeDishesForRestaurantChange,
} = homeDishesSlice.actions;

export default homeDishesSlice.reducer;

/* =========================================================
   SELECTORS
========================================================= */

export const selectHomePopular = (state) => state.homeDishes.popular;

export const selectHomeTrending = (state) => state.homeDishes.trending;

export const selectHomeVeg = (state) => state.homeDishes.veg;

export const selectHomeQuickBites = (state) => state.homeDishes.quickBites;

export const selectHomeLoading = (state) => state.homeDishes.loading;

export const selectHomeFetched = (state) => state.homeDishes.fetched;

export const selectHomeError = (state) => state.homeDishes.error;

export const selectRecommendations = (state) =>
  state.homeDishes.recommendations;

export const selectRecommendationsLoading = (state) =>
  state.homeDishes.recommendationsLoading;

export const selectRecommendationsFetched = (state) =>
  state.homeDishes.recommendationsFetched;

export const selectRecommendationsError = (state) =>
  state.homeDishes.recommendationsError;

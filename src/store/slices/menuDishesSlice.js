import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

/* =========================================================
   RESTAURANT HELPERS
========================================================= */

// Get the selected restaurant's public ID from Redux.
// Adjust this path if your store uses a different slice name.
const getSelectedRestaurantId = (state) => {
  return state.restaurantDetails?.restaurant?.publicId || null;
};

// Build headers for all customer menu requests.
const getRestaurantConfig = (restaurantId, config = {}) => ({
  ...config,
  headers: {
    ...config.headers,
    "X-Restaurant-Id": restaurantId,
  },
});

/* =========================================================
   QUERY HELPERS
========================================================= */

const getSortingParam = (sortBy) => {
  const sortMap = {
    priority: "-priority",
    "price-low": "price",
    "price-high": "-price",
    popular: "-total_orders",
    newest: "-created_at",
  };

  return sortMap[sortBy] || "-priority";
};

const buildQueryParams = (filters) => {
  const params = {
    page: filters.currentPage,
    page_size: filters.itemsPerPage,
    is_available: true,
  };

  if (filters.searchQuery?.trim()) {
    params.search = filters.searchQuery.trim();
  }

  if (filters.selectedCategory !== "all") {
    params.category__public_id = filters.selectedCategory;
  }

  if (filters.priceRange.min > 0) {
    params.price__gte = filters.priceRange.min;
  }

  if (filters.priceRange.max < 10000) {
    params.price__lte = filters.priceRange.max;
  }

  if (filters.isVeg !== null) {
    params.is_veg = filters.isVeg;
  }

  if (filters.isSpicy !== null) {
    params.is_spicy = filters.isSpicy;
  }

  if (filters.sortBy) {
    params.ordering = getSortingParam(filters.sortBy);
  }

  return params;
};

/* =========================================================
   CACHE HELPER
========================================================= */

// Include restaurant ID in the key so switching restaurants
// cannot reuse another restaurant's cached dishes.
const generateCacheKey = (filters, restaurantId) =>
  JSON.stringify({
    restaurantId,
    search: filters.searchQuery,
    category: filters.selectedCategory,
    priceMin: filters.priceRange.min,
    priceMax: filters.priceRange.max,
    veg: filters.isVeg,
    spicy: filters.isSpicy,
    sort: filters.sortBy,
    page: filters.currentPage,
    pageSize: filters.itemsPerPage,
  });

/* =========================================================
   ERROR HELPER
========================================================= */

const getRequestError = (err, fallbackMessage) => ({
  message:
    err.response?.data?.error ||
    err.response?.data?.message ||
    err.message ||
    fallbackMessage,
  status: err.response?.status,
  details: err.response?.data,
});

/* =========================================================
   ASYNC THUNKS
========================================================= */

/**
 * Fetch filtered customer menu dishes.
 */
export const fetchMenuDishes = createAsyncThunk(
  "menuDishes/fetchMenuDishes",
  async (filters, thunkApi) => {
    try {
      const state = thunkApi.getState();
      const restaurantId = getSelectedRestaurantId(state);

      if (!restaurantId) {
        return thunkApi.rejectWithValue({
          message: "Please select a restaurant before loading dishes.",
        });
      }

      const cacheKey = generateCacheKey(filters, restaurantId);
      const cachedData = state.menuDishes.cache[cacheKey];

      if (cachedData) {
        return {
          ...cachedData,
          cacheKey,
          fromCache: true,
        };
      }

      const params = buildQueryParams(filters);

      const res = await axiosClient.get(
        "/menu/customer/dishes",
        getRestaurantConfig(restaurantId, { params })
      );

      return {
        results: Array.isArray(res.data.results)
          ? res.data.results
          : [],
        count: res.data.count ?? 0,
        next: res.data.next ?? null,
        previous: res.data.previous ?? null,
        cacheKey,
        fromCache: false,
        restaurantId,
      };
    } catch (err) {
      return thunkApi.rejectWithValue(
        getRequestError(err, "Failed to fetch dishes.")
      );
    }
  }
);

/**
 * Fetch Popular, Trending, and Quick Bites dishes.
 */
export const fetchQuickSections = createAsyncThunk(
  "menuDishes/fetchQuickSections",
  async (_, thunkApi) => {
    try {
      const state = thunkApi.getState();
      const restaurantId = getSelectedRestaurantId(state);

      if (!restaurantId) {
        return thunkApi.rejectWithValue({
          message: "Please select a restaurant before loading menu sections.",
        });
      }

      // Skip only if these sections were fetched for the same restaurant.
      if (
        state.menuDishes.sectionsFetched &&
        state.menuDishes.sectionsRestaurantId === restaurantId
      ) {
        return thunkApi.rejectWithValue({ skipError: true });
      }

      const requestConfig = (params) =>
        getRestaurantConfig(restaurantId, { params });

      const [popularRes, trendingRes, quickRes] = await Promise.all([
        axiosClient.get(
          "/menu/customer/dishes",
          requestConfig({
            is_popular: true,
            page_size: 8,
          })
        ),

        axiosClient.get(
          "/menu/customer/dishes",
          requestConfig({
            is_trending: true,
            page_size: 8,
          })
        ),

        axiosClient.get(
          "/menu/customer/dishes",
          requestConfig({
            is_quick_bites: true,
            page_size: 8,
          })
        ),
      ]);

      return {
        popular: Array.isArray(popularRes.data.results)
          ? popularRes.data.results
          : [],
        trending: Array.isArray(trendingRes.data.results)
          ? trendingRes.data.results
          : [],
        quickBites: Array.isArray(quickRes.data.results)
          ? quickRes.data.results
          : [],
        restaurantId,
      };
    } catch (err) {
      return thunkApi.rejectWithValue(
        getRequestError(err, "Failed to fetch menu sections.")
      );
    }
  }
);

/* =========================================================
   INITIAL STATE
========================================================= */

const initialFilters = {
  searchQuery: "",
  selectedCategory: "all",
  priceRange: {
    min: 0,
    max: 10000,
  },
  isVeg: null,
  isSpicy: null,
  sortBy: "",
  currentPage: 1,
  itemsPerPage: 12,
};

const initialState = {
  dishes: [],
  popular: [],
  trending: [],
  quickBites: [],

  filters: initialFilters,

  pagination: {
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  },

  cache: {},

  loading: false,
  sectionsLoading: false,

  error: null,
  sectionsError: null,

  fetched: false,
  sectionsFetched: false,

  // Track which restaurant supplied the current data.
  dishesRestaurantId: null,
  sectionsRestaurantId: null,
};

/* =========================================================
   SLICE
========================================================= */

const menuDishesSlice = createSlice({
  name: "menuDishes",
  initialState,

  reducers: {
    setSearchQuery(state, action) {
      state.filters.searchQuery = action.payload;
      state.filters.currentPage = 1;
    },

    setSelectedCategory(state, action) {
      state.filters.selectedCategory = action.payload;
      state.filters.currentPage = 1;
    },

    setPriceRange(state, action) {
      state.filters.priceRange = action.payload;
      state.filters.currentPage = 1;
    },

    setIsVeg(state, action) {
      state.filters.isVeg = action.payload;
      state.filters.currentPage = 1;
    },

    setIsSpicy(state, action) {
      state.filters.isSpicy = action.payload;
      state.filters.currentPage = 1;
    },

    setSortBy(state, action) {
      state.filters.sortBy = action.payload;
      state.filters.currentPage = 1;
    },

    setCurrentPage(state, action) {
      state.filters.currentPage = action.payload;
    },

    resetMenu(state) {
      return {
        ...initialState,

        // Preserve the cache, but keep restaurant-specific keys.
        cache: state.cache,

        filters: initialFilters,
      };
    },

    clearError(state) {
      state.error = null;
      state.sectionsError = null;
    },

    // Call this when the user switches restaurants.
    clearMenuForRestaurantChange(state) {
      state.dishes = [];
      state.popular = [];
      state.trending = [];
      state.quickBites = [];

      state.pagination = initialState.pagination;

      state.loading = false;
      state.sectionsLoading = false;

      state.error = null;
      state.sectionsError = null;

      state.fetched = false;
      state.sectionsFetched = false;

      state.dishesRestaurantId = null;
      state.sectionsRestaurantId = null;

      // Keep the cache because its keys include restaurant IDs.
    },
  },

  extraReducers: (builder) => {
    builder
      /* -----------------------------------------------
         FILTERED DISHES: PENDING
      ------------------------------------------------ */
      .addCase(fetchMenuDishes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      /* -----------------------------------------------
         FILTERED DISHES: SUCCESS
      ------------------------------------------------ */
      .addCase(fetchMenuDishes.fulfilled, (state, action) => {
        const {
          results,
          count,
          next,
          previous,
          cacheKey,
          fromCache,
          restaurantId,
        } = action.payload;

        state.loading = false;
        state.fetched = true;

        state.dishes = results;
        state.dishesRestaurantId = restaurantId;

        state.pagination.totalItems = count;
        state.pagination.totalPages = Math.ceil(
          count / state.filters.itemsPerPage
        );
        state.pagination.hasNext = Boolean(next);
        state.pagination.hasPrevious = Boolean(previous);

        if (!fromCache && cacheKey) {
          state.cache[cacheKey] = {
            results,
            count,
            next,
            previous,
            restaurantId,
          };
        }
      })

      /* -----------------------------------------------
         FILTERED DISHES: FAILURE
      ------------------------------------------------ */
      .addCase(fetchMenuDishes.rejected, (state, action) => {
        state.loading = false;

        // Do not replace a real error with the cache-skip case.
        state.error = {
          message: action.payload?.message || "Failed to fetch dishes.",
          status: action.payload?.status,
          details: action.payload?.details,
        };
      })

      /* -----------------------------------------------
         QUICK SECTIONS: PENDING
      ------------------------------------------------ */
      .addCase(fetchQuickSections.pending, (state) => {
        state.sectionsLoading = true;
        state.sectionsError = null;
      })

      /* -----------------------------------------------
         QUICK SECTIONS: SUCCESS
      ------------------------------------------------ */
      .addCase(fetchQuickSections.fulfilled, (state, action) => {
        const {
          popular,
          trending,
          quickBites,
          restaurantId,
        } = action.payload;

        state.sectionsLoading = false;
        state.sectionsFetched = true;

        state.popular = popular;
        state.trending = trending;
        state.quickBites = quickBites;

        state.sectionsRestaurantId = restaurantId;
      })

      /* -----------------------------------------------
         QUICK SECTIONS: FAILURE / SKIP
      ------------------------------------------------ */
      .addCase(fetchQuickSections.rejected, (state, action) => {
        state.sectionsLoading = false;

        if (!action.payload?.skipError) {
          state.sectionsError = {
            message:
              action.payload?.message || "Failed to fetch menu sections.",
            status: action.payload?.status,
            details: action.payload?.details,
          };
        }
      });
  },
});

/* =========================================================
   ACTIONS
========================================================= */

export const {
  setSearchQuery,
  setSelectedCategory,
  setPriceRange,
  setIsVeg,
  setIsSpicy,
  setSortBy,
  setCurrentPage,
  resetMenu,
  clearError,
  clearMenuForRestaurantChange,
} = menuDishesSlice.actions;

export default menuDishesSlice.reducer;

/* =========================================================
   SELECTORS
========================================================= */

export const selectDishes = (state) => state.menuDishes.dishes;
export const selectPopular = (state) => state.menuDishes.popular;
export const selectTrending = (state) => state.menuDishes.trending;
export const selectQuickBites = (state) => state.menuDishes.quickBites;

export const selectFilters = (state) => state.menuDishes.filters;
export const selectPagination = (state) => state.menuDishes.pagination;

export const selectLoading = (state) => state.menuDishes.loading;
export const selectSectionsLoading = (state) =>
  state.menuDishes.sectionsLoading;

export const selectError = (state) => state.menuDishes.error;
export const selectSectionsError = (state) =>
  state.menuDishes.sectionsError;

export const selectSectionsFetched = (state) =>
  state.menuDishes.sectionsFetched;

export const selectFetched = (state) => state.menuDishes.fetched;

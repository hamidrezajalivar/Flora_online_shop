import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SortOption } from '@/types/flora';

export interface FilterState {
  search: string;
  category: string;
  minPrice: number | null;
  maxPrice: number | null;
  inStockOnly: boolean;
  sortBy: SortOption;
  page: number;
}

const initialState: FilterState = {
  search: '',
  category: 'all',
  minPrice: null,
  maxPrice: null,
  inStockOnly: false,
  sortBy: 'popular',
  page: 1,
};

const filterSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
    setCategory(state, action: PayloadAction<string>) {
      state.category = action.payload;
      state.page = 1;
    },
    setPriceRange(
      state,
      action: PayloadAction<{ minPrice: number | null; maxPrice: number | null }>
    ) {
      state.minPrice = action.payload.minPrice;
      state.maxPrice = action.payload.maxPrice;
      state.page = 1;
    },
    setInStockOnly(state, action: PayloadAction<boolean>) {
      state.inStockOnly = action.payload;
      state.page = 1;
    },
    setSortBy(state, action: PayloadAction<SortOption>) {
      state.sortBy = action.payload;
      state.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = Math.max(1, action.payload);
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const {
  setSearch,
  setCategory,
  setPriceRange,
  setInStockOnly,
  setSortBy,
  setPage,
  resetFilters,
} = filterSlice.actions;

export default filterSlice.reducer;

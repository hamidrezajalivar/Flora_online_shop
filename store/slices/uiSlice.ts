import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark';

export interface ToastNotice {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

export interface UiState {
  theme: ThemeMode;
  mobileMenuOpen: boolean;
  toast: ToastNotice | null;
}

const initialState: UiState = {
  theme: 'light',
  mobileMenuOpen: false,
  toast: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    setMobileMenuOpen(state, action: PayloadAction<boolean>) {
      state.mobileMenuOpen = action.payload;
    },
    showToast(
      state,
      action: PayloadAction<{ message: string; tone?: 'success' | 'info' | 'error' }>
    ) {
      state.toast = {
        id: Date.now(),
        message: action.payload.message,
        tone: action.payload.tone || 'success',
      };
    },
    clearToast(state) {
      state.toast = null;
    },
  },
});

export const { setTheme, toggleTheme, setMobileMenuOpen, showToast, clearToast } =
  uiSlice.actions;

export default uiSlice.reducer;

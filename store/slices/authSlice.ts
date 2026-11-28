import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService, type LoginPayload, type RegisterPayload } from '@/services/auth.service';
import { accountService, type CreateAddressPayload } from '@/services/account.service';
import type { Address, User } from '@/types/flora';

export interface AuthState {
  user: User | null;
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
  error: null,
};

export const fetchCurrentUser = createAsyncThunk('auth/fetchCurrentUser', async () => {
  const user = await authService.getCurrentUser();
  return user;
});

export const loginUser = createAsyncThunk<User, LoginPayload, { rejectValue: string }>(
  'auth/loginUser',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.login(payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ورود با خطا مواجه شد.';
      return rejectWithValue(message);
    }
  }
);

export const registerUser = createAsyncThunk<User, RegisterPayload, { rejectValue: string }>(
  'auth/registerUser',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.register(payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ثبت‌نام با خطا مواجه شد.';
      return rejectWithValue(message);
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  await authService.logout();
});

export const addUserAddress = createAsyncThunk<
  Address[],
  CreateAddressPayload,
  { rejectValue: string }
>('auth/addUserAddress', async (payload, { rejectWithValue }) => {
  try {
    return await accountService.addAddress(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ذخیره نشانی با خطا مواجه شد.';
    return rejectWithValue(message);
  }
});

export const deleteUserAddress = createAsyncThunk<Address[], string, { rejectValue: string }>(
  'auth/deleteUserAddress',
  async (addressId, { rejectWithValue }) => {
    try {
      return await accountService.deleteAddress(addressId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'حذف نشانی با خطا مواجه شد.';
      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    forceUnauthenticated(state) {
      state.user = null;
      state.status = 'unauthenticated';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        if (state.status === 'idle') {
          state.status = 'loading';
        }
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = action.payload ? 'authenticated' : 'unauthenticated';
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'authenticated';
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'unauthenticated';
        state.error = action.payload || 'ورود با خطا مواجه شد.';
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'authenticated';
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'unauthenticated';
        state.error = action.payload || 'ثبت‌نام با خطا مواجه شد.';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
        state.error = null;
      })
      .addCase(addUserAddress.fulfilled, (state, action) => {
        if (state.user) {
          state.user.addresses = action.payload;
        }
      })
      .addCase(deleteUserAddress.fulfilled, (state, action) => {
        if (state.user) {
          state.user.addresses = action.payload;
        }
      });
  },
});

export const { clearAuthError, forceUnauthenticated } = authSlice.actions;
export default authSlice.reducer;

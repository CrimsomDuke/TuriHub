import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getMe } from '../services/user';

export interface AuthUserDTO {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  username: string;
  phoneNumber: string;
  administrator?: boolean;
}

interface AuthState {
  user: AuthUserDTO | null;
  isAdmin: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAdmin: false,
  loading: false,
  error: null,
};

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async () => getMe(),
  {
    condition: (_, { getState }) => {
      const state = getState() as { auth: AuthState };
      return !state.auth.user && !state.auth.loading && !!localStorage.getItem('token');
    },
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.isAdmin = false;
      localStorage.removeItem('token');
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAdmin = action.payload.administrator ?? false;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.isAdmin = false;
        state.error = action.error.message || 'Error al cargar usuario';
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;

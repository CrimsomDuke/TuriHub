import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { solicitudService } from '../services/adminService';
import type { SolicitudCancelacionPaqueteDTO } from '../types/Admin';

interface AdminState {
  solicitudes: SolicitudCancelacionPaqueteDTO[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  processingId: number | null;
}

const initialState: AdminState = {
  solicitudes: [],
  page: 0,
  totalPages: 0,
  loading: false,
  error: null,
  processingId: null,
};

export const fetchSolicitudes = createAsyncThunk(
  'admin/fetchSolicitudes',
  async (page: number) => {
    const response = await solicitudService.getAllSolicitudes(page, 10);
    if (!response.success) throw new Error(response.errorMessage || 'Error al cargar solicitudes');
    return { content: response.content, page: response.pageNumber, totalPages: response.totalPages };
  }
);

export const acceptSolicitud = createAsyncThunk(
  'admin/acceptSolicitud',
  async (id: number) => {
    await solicitudService.acceptSolicitud(id);
    return id;
  }
);

export const rejectSolicitud = createAsyncThunk(
  'admin/rejectSolicitud',
  async (id: number) => {
    await solicitudService.rejectSolicitud(id);
    return id;
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSolicitudes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSolicitudes.fulfilled, (state, action) => {
        state.loading = false;
        state.solicitudes = action.payload.content;
        state.page = action.payload.page;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchSolicitudes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar solicitudes';
      })
      .addCase(acceptSolicitud.pending, (state, action) => {
        state.processingId = action.meta.arg;
      })
      .addCase(acceptSolicitud.fulfilled, (state) => {
        state.processingId = null;
      })
      .addCase(acceptSolicitud.rejected, (state) => {
        state.processingId = null;
      })
      .addCase(rejectSolicitud.pending, (state, action) => {
        state.processingId = action.meta.arg;
      })
      .addCase(rejectSolicitud.fulfilled, (state) => {
        state.processingId = null;
      })
      .addCase(rejectSolicitud.rejected, (state) => {
        state.processingId = null;
      });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;

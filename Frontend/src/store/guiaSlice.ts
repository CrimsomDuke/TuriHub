import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Paquete } from '../types/Paquete';
import { getMe } from '../services/user';
import { getGuiaByUserId } from '../services/guia';
import { getPaquetesByGuiaId } from '../services/paquete';
import { API_BASE_URL, resolveImageUrl } from '../services/url';

const PAGE_SIZE = 12;

interface GuiaState {
  guiaId: number | null;
  packages: Paquete[];
  allPackages: Paquete[];
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  totalElements: number;
  selectedStatus: string;
  statusCounts: Record<string, number>;
}

const initialState: GuiaState = {
  guiaId: null,
  packages: [],
  allPackages: [],
  loading: false,
  error: null,
  currentPage: 0,
  totalPages: 0,
  totalElements: 0,
  selectedStatus: 'TODOS',
  statusCounts: {},
};

export const initGuia = createAsyncThunk('guia/init', async () => {
  const userData = await getMe();
  const guiaData = await getGuiaByUserId(userData.id.toString());
  if (!guiaData?.success || !guiaData?.data) {
    throw new Error('Usuario no registrado como guía');
  }
  const resolvedId = guiaData.data.userId ?? guiaData.data.id;
  return (typeof resolvedId === 'string' ? Number(resolvedId) : resolvedId) as number;
});

export const fetchGuiaPackages = createAsyncThunk(
  'guia/fetchPackages',
  async (
    { guiaId, page, status }: { guiaId: number; page: number; status: string },
    { signal }
  ) => {
    const token = localStorage.getItem('token');
    const allData = await getPaquetesByGuiaId(guiaId, 0, 1000, undefined);
    const allPkgs: Paquete[] = Array.isArray(allData?.content) ? allData.content : [];

    const allWithImages = await Promise.all(
      allPkgs.map(async (p) => {
        if (!p.id) return { ...p, imageUrl: null };
        try {
          const fotosRes = await fetch(`${API_BASE_URL}/api/paquetes/${p.id}/fotos`, {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            signal,
          });
          if (!fotosRes.ok) return { ...p, imageUrl: null };
          const fotosJson = await fotosRes.json();
          const imagePath = fotosJson?.content?.[0]?.imagePath ?? null;
          return { ...p, imageUrl: resolveImageUrl(imagePath) };
        } catch (err: any) {
          if (err?.name === 'AbortError') throw err;
          return { ...p, imageUrl: null };
        }
      })
    );

    const statusCounts = allWithImages.reduce(
      (acc, pkg) => {
        const st = pkg.estadoPaquete || 'UNKNOWN';
        acc[st] = (acc[st] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const filtered =
      status !== 'TODOS' ? allWithImages.filter((pkg) => pkg.estadoPaquete === status) : allWithImages;

    const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    return {
      packages: paginated,
      allPackages: allWithImages,
      totalPages: Math.ceil(filtered.length / PAGE_SIZE),
      totalElements: filtered.length,
      statusCounts,
    };
  }
);

const guiaSlice = createSlice({
  name: 'guia',
  initialState,
  reducers: {
    setSelectedStatus(state, action: PayloadAction<string>) {
      state.selectedStatus = action.payload;
      state.currentPage = 0;
    },
    setGuiaPage(state, action: PayloadAction<number>) {
      state.currentPage = action.payload;
    },
    clearGuiaError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initGuia.fulfilled, (state, action) => {
        state.guiaId = action.payload;
      })
      .addCase(initGuia.rejected, (state, action) => {
        state.error = action.error.message || 'Error al inicializar guía';
      })
      .addCase(fetchGuiaPackages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGuiaPackages.fulfilled, (state, action) => {
        state.loading = false;
        state.packages = action.payload.packages;
        state.allPackages = action.payload.allPackages;
        state.totalPages = action.payload.totalPages;
        state.totalElements = action.payload.totalElements;
        state.statusCounts = action.payload.statusCounts;
      })
      .addCase(fetchGuiaPackages.rejected, (state, action) => {
        state.loading = false;
        if (action.error.name !== 'AbortError') {
          state.error = 'Error al cargar los paquetes';
          state.packages = [];
          state.allPackages = [];
        }
      });
  },
});

export const { setSelectedStatus, setGuiaPage, clearGuiaError } = guiaSlice.actions;
export default guiaSlice.reducer;

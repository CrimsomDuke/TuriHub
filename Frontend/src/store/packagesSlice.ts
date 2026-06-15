import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LocalizacionDTO, Paquete } from '../types/Paquete';
import { API_BASE_URL, resolveImageUrl } from '../services/url';

const PAGE_SIZE = 8;

export interface FiltersState {
  titulo: string;
  descripcion: string;
  referencia: string;
  precioMinimo: string;
  precioMaximo: string;
  limitePersonasMinimo: string;
  limitePersonasMaximo: string;
  localizacionId: string;
}

interface PackagesState {
  packages: Paquete[];
  loading: boolean;
  error: string | null;
  query: string;
  currentPage: number;
  totalPages: number;
  showFilters: boolean;
  showMyReservations: boolean;
  filters: FiltersState;
  localizaciones: LocalizacionDTO[];
}

const emptyFilters: FiltersState = {
  titulo: '',
  descripcion: '',
  referencia: '',
  precioMinimo: '',
  precioMaximo: '',
  limitePersonasMinimo: '',
  limitePersonasMaximo: '',
  localizacionId: '',
};

const initialState: PackagesState = {
  packages: [],
  loading: false,
  error: null,
  query: '',
  currentPage: 0,
  totalPages: 0,
  showFilters: false,
  showMyReservations: false,
  filters: emptyFilters,
  localizaciones: [],
};

async function enrichWithImages(content: Paquete[], signal?: AbortSignal): Promise<Paquete[]> {
  const token = localStorage.getItem('token');
  return Promise.all(
    content.map(async (p) => {
      if (!p.id) return { ...p, imageUrl: null };
      try {
        const fotosRes = await fetch(`${API_BASE_URL}/api/paquetes/${p.id}/fotos`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          signal,
        });
        if (!fotosRes.ok) return { ...p, imageUrl: null };
        const json = await fotosRes.json();
        const imagePath = json?.content?.[0]?.imagePath ?? null;
        return { ...p, imageUrl: resolveImageUrl(imagePath) };
      } catch (err: any) {
        if (err?.name === 'AbortError') throw err;
        return { ...p, imageUrl: null };
      }
    })
  );
}

export const fetchPackages = createAsyncThunk(
  'packages/fetch',
  async ({ query, page }: { query: string; page: number }, { signal }) => {
    const token = localStorage.getItem('token');
    const res = await fetch(
      `${API_BASE_URL}/api/paquetes/search?search=${encodeURIComponent(query)}&page=${page}&pageSize=${PAGE_SIZE}`,
      { headers: token ? { Authorization: `Bearer ${token}` } : undefined, signal }
    );
    if (!res.ok) throw new Error(res.statusText);
    const data = await res.json();
    if (data?.success === false) return { packages: [] as Paquete[], totalPages: 0, currentPage: page };
    const withImages = await enrichWithImages(data?.content ?? [], signal);
    return { packages: withImages, totalPages: data?.totalPages ?? 0, currentPage: page };
  }
);

export const fetchAdvancedPackages = createAsyncThunk(
  'packages/fetchAdvanced',
  async ({ filters, page = 0 }: { filters: FiltersState; page?: number }, { signal }) => {
    const token = localStorage.getItem('token');
    const params = new URLSearchParams();
    if (filters.titulo) params.append('titulo', filters.titulo);
    if (filters.descripcion) params.append('descripcion', filters.descripcion);
    if (filters.referencia) params.append('referencia', filters.referencia);
    if (filters.precioMinimo) params.append('precioMinimo', filters.precioMinimo);
    if (filters.precioMaximo) params.append('precioMaximo', filters.precioMaximo);
    if (filters.limitePersonasMinimo) params.append('limitePersonasMinimo', filters.limitePersonasMinimo);
    if (filters.limitePersonasMaximo) params.append('limitePersonasMaximo', filters.limitePersonasMaximo);
    if (filters.localizacionId) params.append('localizacionId', filters.localizacionId);
    params.append('page', page.toString());
    params.append('pageSize', PAGE_SIZE.toString());
    params.append('estado', 'ACTIVO');

    const res = await fetch(`${API_BASE_URL}/api/paquetes/advanced-search?${params.toString()}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      signal,
    });
    if (!res.ok) throw new Error(res.statusText);
    const data = await res.json();
    const withImages = await enrichWithImages(data?.content ?? [], signal);
    return { packages: withImages, totalPages: data?.totalPages ?? 0, currentPage: page };
  }
);

export const fetchLocalizaciones = createAsyncThunk(
  'packages/fetchLocalizaciones',
  async () => {
    const token = localStorage.getItem('token');
    const res = await fetch(
      `${API_BASE_URL}/api/localizaciones/search?search=&page=0&pageSize=100`,
      { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
    );
    if (!res.ok) return [] as LocalizacionDTO[];
    const json = await res.json();
    return (json?.success && Array.isArray(json.content)) ? json.content as LocalizacionDTO[] : [] as LocalizacionDTO[];
  },
  {
    condition: (_, { getState }) => {
      const state = getState() as { packages: PackagesState };
      return state.packages.localizaciones.length === 0;
    },
  }
);

const packagesSlice = createSlice({
  name: 'packages',
  initialState,
  reducers: {
    setQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    toggleShowFilters(state) {
      state.showFilters = !state.showFilters;
    },
    toggleShowMyReservations(state) {
      state.showMyReservations = !state.showMyReservations;
    },
    setFilter(state, action: PayloadAction<{ name: keyof FiltersState; value: string }>) {
      state.filters[action.payload.name] = action.payload.value;
    },
    clearFilters(state) {
      state.filters = emptyFilters;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPackages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPackages.fulfilled, (state, action) => {
        state.loading = false;
        state.packages = action.payload.packages;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchPackages.rejected, (state, action) => {
        state.loading = false;
        if (action.error.name !== 'AbortError') {
          state.packages = [];
          state.error = action.error.message || 'Error al cargar paquetes';
        }
      })
      .addCase(fetchAdvancedPackages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdvancedPackages.fulfilled, (state, action) => {
        state.loading = false;
        state.packages = action.payload.packages;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchAdvancedPackages.rejected, (state, action) => {
        state.loading = false;
        if (action.error.name !== 'AbortError') state.packages = [];
      })
      .addCase(fetchLocalizaciones.fulfilled, (state, action) => {
        state.localizaciones = action.payload;
      });
  },
});

export const { setQuery, toggleShowFilters, toggleShowMyReservations, setFilter, clearFilters } =
  packagesSlice.actions;
export default packagesSlice.reducer;

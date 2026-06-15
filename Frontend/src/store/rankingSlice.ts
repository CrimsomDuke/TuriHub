import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { rankingService } from '../services/rankingService';
import type {
  FiltroPaquete,
  HistorialEntry,
  Logro,
  MiPosicion,
  RankingEntry,
  RankingPaquete,
  Temporada,
} from '../types/Ranking';

export interface RankingState {
  ranking: RankingEntry[];
  temporadas: Temporada[];
  temporadaSeleccionadaId: number | null;
  temporadasLoaded: boolean;
  miPosicion: MiPosicion | null;
  logros: Logro[];
  historial: HistorialEntry[];
  rankingPaquetes: RankingPaquete[];
  filtroPaquete: FiltroPaquete;
  loadingPaquetes: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: RankingState = {
  ranking: [],
  temporadas: [],
  temporadaSeleccionadaId: null,
  temporadasLoaded: false,
  miPosicion: null,
  logros: [],
  historial: [],
  rankingPaquetes: [],
  filtroPaquete: 'popularidad',
  loadingPaquetes: false,
  loading: false,
  error: null,
};

export const fetchTemporadas = createAsyncThunk('ranking/fetchTemporadas', async () => {
  return rankingService.getTemporadas();
});

export const fetchRanking = createAsyncThunk(
  'ranking/fetchRanking',
  async ({ temporadaId }: { temporadaId: number | null }) => {
    if (temporadaId) {
      return rankingService.getRankingPorTemporada(temporadaId);
    }
    return rankingService.getRankingTemporadaActual();
  }
);

export const fetchMiPosicion = createAsyncThunk('ranking/fetchMiPosicion', async (userId: number) => {
  return rankingService.getMiPosicion(userId);
});

export const fetchLogros = createAsyncThunk('ranking/fetchLogros', async (userId: number) => {
  return rankingService.getLogrosUsuario(userId);
});

export const fetchHistorial = createAsyncThunk('ranking/fetchHistorial', async (userId: number) => {
  return rankingService.getHistorialPuntos(userId);
});

export const fetchRankingPaquetes = createAsyncThunk(
  'ranking/fetchRankingPaquetes',
  async (filtro: FiltroPaquete) => {
    return rankingService.getRankingPaquetes(filtro);
  }
);

export const reiniciarTemporada = createAsyncThunk(
  'ranking/reiniciarTemporada',
  async ({ code, nombre }: { code: string; nombre?: string }) => {
    return rankingService.reiniciarTemporada(code, nombre);
  }
);

const rankingSlice = createSlice({
  name: 'ranking',
  initialState,
  reducers: {
    setTemporadaSeleccionada(state, action: PayloadAction<number | null>) {
      state.temporadaSeleccionadaId = action.payload;
    },
    setFiltroPaquete(state, action: PayloadAction<FiltroPaquete>) {
      state.filtroPaquete = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTemporadas.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTemporadas.fulfilled, (state, action) => {
        state.loading = false;
        state.temporadas = action.payload;
        state.temporadasLoaded = true;
        const activa = action.payload.find((t) => t.activa);
        if (activa && state.temporadaSeleccionadaId === null) {
          state.temporadaSeleccionadaId = activa.id;
        }
      })
      .addCase(fetchTemporadas.rejected, (state, action) => {
        state.loading = false;
        state.temporadasLoaded = true;
        state.error = action.error.message || 'Error al cargar temporadas';
      })
      .addCase(fetchRanking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRanking.fulfilled, (state, action) => {
        state.loading = false;
        state.ranking = action.payload;
      })
      .addCase(fetchRanking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar ranking';
      })
      .addCase(fetchMiPosicion.fulfilled, (state, action) => {
        state.miPosicion = action.payload;
      })
      .addCase(fetchMiPosicion.rejected, (state) => {
        state.miPosicion = null;
      })
      .addCase(fetchLogros.fulfilled, (state, action) => {
        state.logros = action.payload;
      })
      .addCase(fetchHistorial.fulfilled, (state, action) => {
        state.historial = action.payload;
      })
      .addCase(fetchRankingPaquetes.pending, (state) => {
        state.loadingPaquetes = true;
      })
      .addCase(fetchRankingPaquetes.fulfilled, (state, action) => {
        state.loadingPaquetes = false;
        state.rankingPaquetes = action.payload;
      })
      .addCase(fetchRankingPaquetes.rejected, (state) => {
        state.loadingPaquetes = false;
      })
      .addCase(reiniciarTemporada.fulfilled, (state, action) => {
        state.temporadaSeleccionadaId = action.payload.id;
      });
  },
});

export const { setTemporadaSeleccionada, setFiltroPaquete, clearError } = rankingSlice.actions;
export default rankingSlice.reducer;

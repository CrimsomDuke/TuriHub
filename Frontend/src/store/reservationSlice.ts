import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { reservationService } from '../services/reservationService';
import type {
  GroupedReservation,
  ParticipantFormData,
  PaqueteParticipantesCreateDTO,
} from '../services/reservationService';

export interface ReservationState {
  reservations: GroupedReservation[];
  participants: ParticipantFormData[];
  activePaqueteId: number | null;
  loading: boolean;
  submitting: boolean;
  error: string | null;
  successMessage: string | null;
}

const emptyParticipant = (): ParticipantFormData => ({
  nombre: '',
  apellido: '',
  ciParticipante: '',
});

const initialState: ReservationState = {
  reservations: [],
  participants: [emptyParticipant()],
  activePaqueteId: null,
  loading: false,
  submitting: false,
  error: null,
  successMessage: null,
};

export const fetchUserReservations = createAsyncThunk(
  'reservation/fetchUserReservations',
  async (userId: number) => reservationService.getUserReservations(userId)
);

export const createReservation = createAsyncThunk(
  'reservation/createReservation',
  async ({
    paqueteId,
    participantes,
  }: {
    paqueteId: number;
    participantes: PaqueteParticipantesCreateDTO[];
  }) => {
    return reservationService.createReservation({ paqueteId, participantes });
  }
);

const reservationSlice = createSlice({
  name: 'reservation',
  initialState,
  reducers: {
    initReservationForm(state, action: PayloadAction<{ paqueteId: number; user?: { firstName?: string; lastName?: string; phoneNumber?: string } }>) {
      state.activePaqueteId = action.payload.paqueteId;
      state.error = null;
      state.successMessage = null;
      const user = action.payload.user;
      state.participants = [{
        nombre: user?.firstName || '',
        apellido: user?.lastName || '',
        ciParticipante: user?.phoneNumber || '',
      }];
    },
    addParticipant(state) {
      state.participants.push(emptyParticipant());
    },
    removeParticipant(state, action: PayloadAction<number>) {
      if (action.payload === 0) return;
      state.participants = state.participants.filter((_, i) => i !== action.payload);
    },
    updateParticipant(
      state,
      action: PayloadAction<{ index: number; field: keyof ParticipantFormData; value: string }>
    ) {
      const { index, field, value } = action.payload;
      if (state.participants[index]) {
        state.participants[index] = { ...state.participants[index], [field]: value };
      }
    },
    clearReservationFeedback(state) {
      state.error = null;
      state.successMessage = null;
    },
    resetReservationForm(state) {
      state.participants = [emptyParticipant()];
      state.activePaqueteId = null;
      state.error = null;
      state.successMessage = null;
      state.submitting = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserReservations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.reservations = action.payload;
      })
      .addCase(fetchUserReservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Error al cargar reservas';
      })
      .addCase(createReservation.pending, (state) => {
        state.submitting = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createReservation.fulfilled, (state) => {
        state.submitting = false;
        state.successMessage = '¡Reserva registrada con éxito!';
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.error.message || 'Error al registrar la reserva';
      });
  },
});

export const {
  initReservationForm,
  addParticipant,
  removeParticipant,
  updateParticipant,
  clearReservationFeedback,
  resetReservationForm,
} = reservationSlice.actions;

export default reservationSlice.reducer;

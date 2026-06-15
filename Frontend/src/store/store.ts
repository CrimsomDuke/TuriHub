import { configureStore } from '@reduxjs/toolkit';
import rankingReducer from './rankingSlice';
import reservationReducer from './reservationSlice';
import authReducer from './authSlice';
import packagesReducer from './packagesSlice';
import adminReducer from './adminSlice';
import chatbotReducer from './chatbotSlice';
import guiaReducer from './guiaSlice';

export const store = configureStore({
  reducer: {
    ranking: rankingReducer,
    reservation: reservationReducer,
    auth: authReducer,
    packages: packagesReducer,
    admin: adminReducer,
    chatbot: chatbotReducer,
    guia: guiaReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

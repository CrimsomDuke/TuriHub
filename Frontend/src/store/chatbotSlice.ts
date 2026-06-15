import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { getMe } from '../services/user';
import { API_BASE_URL } from '../services/url';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  content: string;
}

const WELCOME: ChatMessage = {
  id: 'welcome',
  sender: 'bot',
  content: 'Hola — soy el asistente de TuriHub. ¿En qué puedo ayudarte?',
};

function loadMessages(): ChatMessage[] {
  try {
    const saved = localStorage.getItem('chatbot-messages');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [WELCOME];
}

interface ChatbotState {
  open: boolean;
  messages: ChatMessage[];
  loading: boolean;
}

const initialState: ChatbotState = {
  open: localStorage.getItem('chatbot-open') === 'true',
  messages: loadMessages(),
  loading: false,
};

export const sendChatMessage = createAsyncThunk(
  'chatbot/sendMessage',
  async ({ text, pendingId }: { text: string; pendingId: string }) => {
    let username = 'Usuario';
    try {
      const userData = await getMe();
      username = userData.username || userData.firstName || 'Usuario';
    } catch {}

    const token = localStorage.getItem('token');
    const body = new URLSearchParams();
    body.append('message', text);
    body.append('username', username);

    const res = await fetch(`${API_BASE_URL}/api/chatbot/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body.toString(),
    });

    const json = await res.json().catch(() => null);
    if (json && json.success === false) {
      return { pendingId, content: (json.errorMessage ?? 'Error del servidor') as string };
    }
    let content: string = json?.data?.content ?? json?.content ?? json ?? 'No hay respuesta.';
    content = String(content).replace(/\[\[([^\]]+)\]\]/g, '$1');
    return { pendingId, content };
  }
);

const chatbotSlice = createSlice({
  name: 'chatbot',
  initialState,
  reducers: {
    setOpen(state, action: PayloadAction<boolean>) {
      state.open = action.payload;
    },
    addMessage(state, action: PayloadAction<ChatMessage>) {
      state.messages.push(action.payload);
    },
    clearMessages(state) {
      state.messages = [WELCOME];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => {
        state.loading = true;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false;
        const msg = state.messages.find((m) => m.id === action.payload.pendingId);
        if (msg) msg.content = action.payload.content;
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false;
        const msg = state.messages.find((m) => m.id === action.meta.arg.pendingId);
        if (msg) msg.content = 'Error al conectar con el chatbot.';
      });
  },
});

export const { setOpen, addMessage, clearMessages } = chatbotSlice.actions;
export default chatbotSlice.reducer;

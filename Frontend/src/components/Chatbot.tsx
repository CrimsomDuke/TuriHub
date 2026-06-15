import { useEffect, useRef } from "react";
import ChatbotMessage from "./ChatbotMessage";
import "../styles/chatbot.css";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setOpen, addMessage, clearMessages, sendChatMessage } from "../store/chatbotSlice";

export default function Chatbot() {
  const dispatch = useAppDispatch();
  const { open, messages } = useAppSelector((state) => state.chatbot);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    localStorage.setItem("chatbot-messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("chatbot-open", open.toString());
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  async function handleSend() {
    const text = inputRef.current?.value.trim();
    if (!text || !inputRef.current) return;
    inputRef.current.value = "";

    const pendingId = `${Date.now()}-pending`;
    dispatch(addMessage({ id: `${Date.now()}-u`, sender: "user", content: text }));
    dispatch(addMessage({ id: pendingId, sender: "bot", content: "Escribiendo..." }));
    dispatch(sendChatMessage({ text, pendingId }));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleSend();
  }

  return (
    <div className={`home-chatbot ${open ? "open" : "closed"}`}>
      <div
        className="chatbot-window"
        role="dialog"
        aria-label="Chatbot TuriHub"
        aria-modal="false"
        aria-hidden={!open}
      >
        <div className="chatbot-header">
          <div className="chatbot-title">Asistente TuriHub</div>
          <div className="chatbot-actions">
            <button
              className="chatbot-btn chatbot-clear-btn"
              onClick={() => dispatch(clearMessages())}
              aria-label="Borrar historial"
              title="Borrar historial"
            >
              🗑️
            </button>
            <button
              className="chatbot-btn"
              ref={closeBtnRef}
              onClick={() => {
                try { closeBtnRef.current?.blur(); } catch {}
                dispatch(setOpen(false));
                setTimeout(() => { try { openBtnRef.current?.focus(); } catch {} }, 0);
              }}
              aria-label="Cerrar chat"
              title="Cerrar"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="chatbot-messages" ref={scrollRef}>
          {messages.map((m) => (
            <ChatbotMessage key={m.id} sender={m.sender} content={m.content} />
          ))}
        </div>

        <div className="chatbot-input">
          <input
            ref={inputRef}
            onKeyDown={handleKeyDown}
            placeholder="Escribe un mensaje..."
            aria-label="Mensaje chatbot"
          />
          <button onClick={handleSend} aria-label="Enviar">
            Enviar
          </button>
        </div>
      </div>

      <button
        className="chatbot-open-btn"
        ref={openBtnRef}
        onClick={() => {
          dispatch(setOpen(true));
          setTimeout(() => { try { inputRef.current?.focus(); } catch {} }, 50);
        }}
        aria-label="Abrir chatbot"
        title="Abrir asistente"
        aria-expanded={open}
      >
        💬
      </button>
    </div>
  );
}

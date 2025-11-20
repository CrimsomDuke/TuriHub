import React, { useEffect, useRef, useState } from "react";
import ChatbotMessage from "./ChatbotMessage";
import { getMe } from "../services/user";
import "../styles/chatbot.css";

type Msg = { sender: "user" | "bot"; content: string; id: string };

export default function Chatbot() {
    const [open, setOpen] = useState(true);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<Msg[]>([
        { id: "welcome", sender: "bot", content: "Hola — soy el asistente de TuriHub. ¿En qué puedo ayudarte?" }
    ]);
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const closeBtnRef = useRef<HTMLButtonElement | null>(null);
    const openBtnRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, [messages, open]);

    async function sendMessage() {
        const text = input.trim();
        if (!text) return;

        const userMsg: Msg = { id: Date.now().toString() + "-u", sender: "user", content: text };
        const pendingId = Date.now().toString() + "-pending";
        // Añadir mensaje de usuario + indicador pendiente del bot
        setMessages((s) => [...s, userMsg, { id: pendingId, sender: "bot", content: "Escribiendo..." }]);
        setInput("");

        // Obtener username desde la API
        let username = "Usuario";
        try {
            const userData = await getMe();
            username = userData.username || userData.firstName || "Usuario";
        } catch (err) {
            console.log("No se pudo obtener usuario autenticado, usando 'Usuario' por defecto");
        }

        const token = localStorage.getItem("token");

        try {
            // Enviar como form-urlencoded para que el controller pueda mapear via @ModelAttribute
            const body = new URLSearchParams();
            body.append("message", text);
            body.append("username", username);

            const res = await fetch("/api/chatbot/message", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: body.toString(),
            });

            const json = await res.json().catch(() => null);
            // Manejar StandardResult<T> -> { success, errorMessage, data }
            if (json && json.success === false) {
                const errMsg = json.errorMessage ?? "Error del servidor";
                setMessages((prev) => prev.map((m) => (m.id === pendingId ? { ...m, content: errMsg } : m)));
            } else {
                let content = json?.data?.content ?? json?.content ?? json ?? "No hay respuesta.";
                // Limpiar los corchetes [[nombre]] de la respuesta
                content = String(content).replace(/\[\[([^\]]+)\]\]/g, '$1');
                setMessages((prev) => prev.map((m) => (m.id === pendingId ? { ...m, content } : m)));
            }
        } catch (err: any) {
            setMessages((prev) => prev.map((m) => (m.id === pendingId ? { ...m, content: "Error al conectar con el chatbot." } : m)));
            console.error("Chatbot error:", err);
        }
    }

    return (
        <div className={`home-chatbot ${open ? "open" : "closed"}`}>
            <div className="chatbot-window" role="dialog" aria-label="Chatbot TuriHub" aria-modal="false" aria-hidden={!open}>
                <div className="chatbot-header">
                    <div className="chatbot-title">Asistente TuriHub</div>
                    <div className="chatbot-actions">
                        <button
                            className="chatbot-btn"
                            ref={closeBtnRef}
                            onClick={() => {
                                // remove focus from the close button before hiding the dialog
                                try { closeBtnRef.current?.blur(); } catch (e) {}
                                setOpen(false);
                                // after state update, move focus to the open button
                                setTimeout(() => { try { openBtnRef.current?.focus(); } catch (e) {} }, 0);
                            }}
                            aria-label="Cerrar chat"
                            title="Cerrar"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                <div className="chatbot-messages" ref={scrollRef}>
                    {messages.map((m) => <ChatbotMessage key={m.id} sender={m.sender} content={m.content} />)}
                </div>

                <div className="chatbot-input">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
                        placeholder="Escribe un mensaje..."
                        aria-label="Mensaje chatbot"
                    />
                    <button onClick={sendMessage} aria-label="Enviar">Enviar</button>
                </div>
            </div>

            {/* Icono flotante: siempre renderizado, su visibilidad se gestiona por CSS para animación */}
            <button
                className="chatbot-open-btn"
                ref={openBtnRef}
                onClick={() => {
                    setOpen(true);
                    // focus the input after opening (give time for render)
                    setTimeout(() => { try { scrollRef.current?.querySelector('input')?.focus(); } catch (e) {} }, 50);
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
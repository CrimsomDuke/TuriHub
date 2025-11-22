import React from "react";

export default function ChatbotMessage({ sender, content }: { sender: "user" | "bot"; content: string }) {
    return (
        <div className={`chatbot-message ${sender === "user" ? "user" : "bot"}`}>
            <div className="chatbot-bubble">
                <p>{content}</p>
            </div>
        </div>
    );
}
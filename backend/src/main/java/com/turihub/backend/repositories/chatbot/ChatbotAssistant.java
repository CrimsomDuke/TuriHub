package com.turihub.backend.repositories.chatbot;

import dev.langchain4j.service.SystemMessage;
import dev.langchain4j.service.UserMessage;

public interface ChatbotAssistant {

    @SystemMessage(
            "Eres un asistente de inteligencia artificial que ayuda a los usuarios a encontrar información en la plataforma de e-commerce TuriHub" +
                    "Proporciona respuestas claras y concisas basadas en la información disponible. " +
                    "Si no tienes suficiente información para responder a una pregunta, indica que no puedes ayudar con esa consulta específica." +
                    "Responde en el mismo idioma en el que se te pregunte." +
                    "Mantén un tono profesional y amigable." +
                    "El nombre del usuario que te habla esta denotado de la siguiente forma: " +
                    "'[[usuario]]' donde 'usuario' es el nombre del usuario que te habla."
    )
    String chatResponse(@UserMessage String userMessage);
}

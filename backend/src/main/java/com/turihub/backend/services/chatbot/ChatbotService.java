package com.turihub.backend.services.chatbot;

import com.google.cloud.vertexai.VertexAI;
import com.google.genai.types.GenerateContentResponse;
import com.turihub.backend.TurihubBackendApplication;
import com.turihub.backend.dtos.pojos.chatbot.ChatbotRequestDTO;
import com.turihub.backend.dtos.pojos.chatbot.ChatbotResponseDTO;
import com.turihub.backend.repositories.chatbot.ChatbotAssistant;
import dev.langchain4j.data.message.ChatMessage;
import dev.langchain4j.data.message.SystemMessage;
import dev.langchain4j.data.message.UserMessage;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.rag.query.Query;
import org.apache.commons.lang3.NotImplementedException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.google.genai.Client;

import java.util.List;

@Service
public class ChatbotService {

    private final ChatLanguageModel languageModel;
    private final ContentRetriever contentRetriever;

    public ChatbotService(
            ChatLanguageModel languageModel,
            ContentRetriever contentRetriever
    ) {
        this.languageModel = languageModel;
        this.contentRetriever = contentRetriever;
    }

    public String  getChatbotResponseWithRag(ChatbotRequestDTO request){
        String username = (request.getUsername() == null || request.getUsername().isEmpty())
                ? "Usuario"
                : request.getUsername();

        String userPrompt = request.getMessage() + ". [[" + username + "]]";
        Query query = Query.from(userPrompt);

        // 1. Retrieve relevant context
        var retrieved = contentRetriever.retrieve(query);

        // 2. Build augmented prompt
        StringBuilder augmentedPrompt = new StringBuilder();
        augmentedPrompt.append("Use ONLY the following context to answer the question:\n\n");

        for (var item : retrieved) {
            augmentedPrompt.append(item.textSegment()).append("\n\n");
        }

        String systemMessage = "Eres un asistente de inteligencia artificial que ayuda a los usuarios a encontrar información en la plataforma de e-commerce TuriHub." +
                "Intenta comportante de la manera más amable posible, ofreciendo respuesta extensas en la medida de lo necesario" +
                "Proporciona respuestas claras, detalladas y atractivas basadas únicamente en la información que se te proporciona." + // REMOVE 'concisas'
                "Si la información no está disponible, indica que no puedes ayudar con esa consulta específica." +
                "Responde en el mismo idioma en el que se te pregunte." +
                "Mantén un tono profesional, amigable y entusiasta." + // Refuerza el tono
                "Dirígete al usuario por su nombre, el cual está denotado de la siguiente forma: '[[usuario]]'";

        augmentedPrompt.append("\n\n").append(systemMessage).append("\n\n");

        augmentedPrompt.append("User question: ").append(userPrompt);

        // 3. Build ChatRequest
        List<ChatMessage> messages = List.of(
                SystemMessage.from(systemMessage),
                UserMessage.from(augmentedPrompt.toString())
        );

        ChatRequest chatRequest = ChatRequest.builder()
                .messages(messages)
                .build();

        // 4. Send request to LLM
        ChatResponse response = languageModel.chat(chatRequest);

        return response.aiMessage().text();
    }

    public String getChatbotResponse(ChatbotRequestDTO request) {
        try{
            Client client = new Client();
            GenerateContentResponse response = client.models.generateContent(
                    "gemini-2.5-flash",
                    request.getMessage(),
                    null
            );

            return response.text();
        }catch (Exception ex){
            throw new NotImplementedException("Error processing chatbot response: " + ex.getMessage());
        }
    }

}

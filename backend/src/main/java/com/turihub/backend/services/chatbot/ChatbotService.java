package com.turihub.backend.services.chatbot;

import com.google.cloud.vertexai.VertexAI;
import com.google.genai.types.GenerateContentResponse;
import com.turihub.backend.TurihubBackendApplication;
import com.turihub.backend.dtos.pojos.chatbot.ChatbotRequestDTO;
import com.turihub.backend.dtos.pojos.chatbot.ChatbotResponseDTO;
import com.turihub.backend.repositories.chatbot.ChatbotAssistant;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.service.AiServices;
import org.apache.commons.lang3.NotImplementedException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.google.genai.Client;

@Service
public class ChatbotService {

    private final ChatbotAssistant chatbotAssistant;

    public ChatbotService(ChatLanguageModel languageModel, ContentRetriever contentRetriever) {
        this.chatbotAssistant = AiServices.builder(ChatbotAssistant.class)
                .chatLanguageModel(languageModel)
                .contentRetriever(contentRetriever)
                .build();

    }

    public String  getChatbotResponseWithRag(ChatbotRequestDTO request){
        String message = request.getMessage();
        String username = request.getUsername();
        if(username == null || username.isEmpty()){
            username = "Usuario";
        }

        message += ". [[" + username + "]]";
        String response = this.chatbotAssistant.chatResponse(message);
        return response;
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

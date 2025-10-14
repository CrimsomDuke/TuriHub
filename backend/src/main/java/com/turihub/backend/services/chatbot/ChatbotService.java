package com.turihub.backend.services.chatbot;

import com.turihub.backend.dtos.pojos.chatbot.ChatbotRequestDTO;
import com.turihub.backend.dtos.pojos.chatbot.ChatbotResponseDTO;
import com.turihub.backend.repositories.chatbot.ChatbotAssistant;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.service.AiServices;
import org.apache.commons.lang3.NotImplementedException;
import org.springframework.stereotype.Service;

@Service
public class ChatbotService {

    private final ChatbotAssistant chatbotAssistant;

    public ChatbotService(ChatLanguageModel languageModel, ContentRetriever contentRetriever) {
        this.chatbotAssistant = AiServices.builder(ChatbotAssistant.class)
                .chatLanguageModel(languageModel)
                .contentRetriever(contentRetriever)
                .build();
    }

    public String  getChatbotResponse(ChatbotRequestDTO request){
        String message = request.getMessage();
        String username = request.getUsername();
        if(username == null || username.isEmpty()){
            username = "Usuario";
        }

        message += ". [[" + username + "]]";
        String response = this.chatbotAssistant.chatResponse(message);
        return response;
    }

}

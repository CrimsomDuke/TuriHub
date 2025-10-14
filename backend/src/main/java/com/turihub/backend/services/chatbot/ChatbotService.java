package com.turihub.backend.services.chatbot;

import com.turihub.backend.dtos.pojos.chatbot.ChatbotRequestDTO;
import com.turihub.backend.dtos.pojos.chatbot.ChatbotResponseDTO;
import org.apache.commons.lang3.NotImplementedException;
import org.springframework.stereotype.Service;

@Service
public class ChatbotService {

    public ChatbotResponseDTO getChatbotResponse(ChatbotRequestDTO request){
        throw new NotImplementedException("Por implementar");
    }

}

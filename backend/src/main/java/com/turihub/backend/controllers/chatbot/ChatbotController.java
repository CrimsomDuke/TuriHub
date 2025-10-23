package com.turihub.backend.controllers.chatbot;

import com.turihub.backend.dtos.pojos.StandardResult;
import com.turihub.backend.dtos.pojos.chatbot.ChatbotRequestDTO;
import com.turihub.backend.dtos.pojos.chatbot.ChatbotResponseDTO;
import com.turihub.backend.services.chatbot.ChatbotService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Chatbot controller", description = "Chatbot for messaging with AI")
@RestController
public class ChatbotController{

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    @Operation(summary = "Enviar mensaje al chatbot", description = "Recibe un mensaje y el nombre de usuario, y devuelve la respuesta del chatbot")
    @PostMapping("/api/chatbot/message")
    public StandardResult<ChatbotResponseDTO> sendMessage(ChatbotRequestDTO request){
        StandardResult<ChatbotResponseDTO> result = new StandardResult<>();
        try{
            String response = this.chatbotService.getChatbotResponseWithRag(request);
            ChatbotResponseDTO responseDTO = new ChatbotResponseDTO(response, true);
            result.setData(responseDTO);
            result.setSuccess(true);
        }catch(Exception e){
            result.setSuccess(false);
            result.setErrorMessage("Error al procesar la solicitud: " + e.getMessage());
        }
        return result;
    }



}

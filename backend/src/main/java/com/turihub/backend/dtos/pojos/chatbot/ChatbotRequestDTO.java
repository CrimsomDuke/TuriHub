package com.turihub.backend.dtos.pojos.chatbot;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChatbotRequestDTO {

    private String model;
    private String message;
    private Long userId;
    private String attachmentsJson;

}

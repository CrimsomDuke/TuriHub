export interface ChatbotRequestDTO {
  message: string;
  username?: string;
}

export interface ChatbotResponseDTO {
  content: string;
  isSuccess?: boolean;
  timestamp?: string;
}

export interface ChatMessage {
  sender: "user" | "bot";
  content: string;
  timestamp?: string;
}
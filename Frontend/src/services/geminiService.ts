import { API_BASE_URL } from './url';

interface SendMessageReq {
  message: string;
  username?: string;
}

interface SendMessageRes {
  content: string;
  isSuccess?: boolean;
}

const API_BASE = API_BASE_URL;

async function sendMessage(req: SendMessageReq): Promise<SendMessageRes> {
  const body = {
    message: req.message,
    username: req.username ?? localStorage.getItem("username") ?? "",
  };

  const res = await fetch(`${API_BASE}/api/chatbot/message`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const err = json?.errorMessage ?? `HTTP ${res?.status}`;
    throw new Error(err);
  }

  // backend returns StandardResult<ChatbotResponseDTO> with data.content
  const data = json?.data ?? json;
  const content = data?.content ?? data?.response ?? data?.content ?? "";
  const isSuccess = data?.isSuccess ?? true;
  return { content, isSuccess } as SendMessageRes;
}

export default { sendMessage };

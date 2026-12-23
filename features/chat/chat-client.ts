export type ChatHistoryMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

type ChatClientOptions = {
  apiBaseUrl: string;
  authToken?: string;
  signal?: AbortSignal;
};

export class ChatApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryAfterSeconds = 0,
  ) {
    super(message);
  }
}

const apiUrl = (baseUrl: string, path: string): string =>
  `${baseUrl.replace(/\/$/, "")}${path}`;

const headers = (authToken?: string): HeadersInit => ({
  "Content-Type": "application/json",
  ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
});

const readError = async (
  response: Response,
): Promise<ChatApiError> => {
  let body: {
    message?: string;
    error?: string;
    retryAfterSeconds?: number;
  } = {};
  try {
    body = (await response.json()) as typeof body;
  } catch {
    // Keep the public error friendly when the backend does not return JSON.
  }
  return new ChatApiError(
    body.message || "Kaia is unavailable right now, try again later",
    response.status,
    body.retryAfterSeconds || 0,
  );
};

export async function streamChatMessage(
  options: ChatClientOptions & {
    message: string;
    language: string;
    onChunk: (content: string) => void;
  },
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(
      apiUrl(options.apiBaseUrl, "/api/chat/messages/stream"),
      {
        method: "POST",
        headers: headers(options.authToken),
        body: JSON.stringify({
          message: options.message,
          language: options.language,
        }),
        signal: options.signal,
      },
    );
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ChatApiError(
      "Kaia is unavailable right now, try again later",
      0,
    );
  }

  if (!response.ok) {
    throw await readError(response);
  }
  if (!response.body) {
    throw new ChatApiError(
      "Kaia is unavailable right now, try again later",
      0,
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let eventName = "";
  let reply = "";

  const consumeLine = (line: string): boolean => {
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
      return false;
    }
    if (!line.startsWith("data:")) return false;

    const data = line.slice(5).trim();
    if (!data) return false;
    const parsed = JSON.parse(data) as {
      content?: string;
      message?: string;
    };

    if (eventName === "chunk" && parsed.content) {
      reply += parsed.content;
      options.onChunk(parsed.content);
    }
    if (eventName === "error") {
      throw new ChatApiError(
        parsed.message || "Kaia is unavailable right now, try again later",
        503,
      );
    }
    if (eventName === "done") return true;
    return false;
  };

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (consumeLine(line)) return reply;
    }
    if (done) break;
  }

  if (buffer) consumeLine(buffer);
  if (!reply.trim()) {
    throw new ChatApiError(
      "Kaia is unavailable right now, try again later",
      503,
    );
  }
  return reply;
}

export async function loadChatHistory(
  options: ChatClientOptions & { limit?: number },
): Promise<ChatHistoryMessage[]> {
  const response = await fetch(
    apiUrl(
      options.apiBaseUrl,
      `/api/chat/messages?limit=${options.limit || 50}`,
    ),
    {
      headers: options.authToken
        ? { Authorization: `Bearer ${options.authToken}` }
        : undefined,
      signal: options.signal,
    },
  );
  if (!response.ok) {
    throw await readError(response);
  }
  const body = (await response.json()) as {
    messages?: ChatHistoryMessage[];
  };
  return body.messages || [];
}

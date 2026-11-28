export interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

interface GeminiApiResponse {
  reply?: string;
  error?: string;
}

export async function askGemini(
  question: string,
  history: ChatHistoryItem[] = [],
  signal?: AbortSignal
): Promise<string> {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    signal,
    body: JSON.stringify({
      message: question,
      history,
    }),
  });

  let data: GeminiApiResponse = {};
  try {
    data = (await response.json()) as GeminiApiResponse;
  } catch {
    data = {};
  }

  if (!response.ok) {
    const errorMessage = data.error || `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  if (!data.reply || !data.reply.trim()) {
    throw new Error('Empty reply received from advisor service');
  }

  return data.reply;
}

import {
  ChatAttachment,
  ComparisonResult,
  DailyAssistantResult,
  DocumentAnalysisResult,
  LanguageCode,
  ShoppingResult,
  TransparencyMetadata,
} from '../types/blast';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function readFileAsAttachment(file: File): Promise<ChatAttachment> {
  const maxBytes = 6 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(`"${file.name}" is larger than 6 MB.`);
  }
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const base64Data = btoa(binary);
  const mimeType =
    file.type ||
    (file.name.endsWith('.md')
      ? 'text/markdown'
      : file.name.endsWith('.csv')
      ? 'text/csv'
      : file.name.endsWith('.txt')
      ? 'text/plain'
      : 'application/octet-stream');

  return {
    name: file.name,
    mimeType,
    sizeBytes: file.size,
    base64Data,
  };
}

export function callChatApi(params: {
  message: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  attachments: ChatAttachment[];
  language: LanguageCode;
  useWebSearch: boolean;
}): Promise<{ answer: string; transparency: TransparencyMetadata }> {
  return postJson('/api/ai/chat', params);
}

export function callCompareApi(params: {
  items: string[];
  criteria: string;
  language: LanguageCode;
}): Promise<ComparisonResult> {
  return postJson('/api/ai/compare', params);
}

export function callShoppingApi(params: {
  productName: string;
  budget: number;
  offerPrice: number;
  currency: string;
  notes: string;
  language: LanguageCode;
}): Promise<ShoppingResult> {
  return postJson('/api/ai/shopping', params);
}

export function callDailyApi(params: {
  goal: string;
  existingTasks: string[];
  language: LanguageCode;
}): Promise<DailyAssistantResult> {
  return postJson('/api/ai/daily', params);
}

export function callDocumentApi(params: {
  textContent?: string;
  attachment?: ChatAttachment;
  question?: string;
  language: LanguageCode;
}): Promise<DocumentAnalysisResult> {
  return postJson('/api/ai/document', params);
}

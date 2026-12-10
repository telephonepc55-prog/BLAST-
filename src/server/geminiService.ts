import { GenerateContentResponse, GoogleGenAI, Part, Type } from '@google/genai';
import {
  extractSafeCitations,
  normalizeOfferVerdict,
  normalizeTransparency,
} from '../lib/decisionLogic';
import {
  CitationSource,
  ComparisonResult,
  DailyAssistantResult,
  DocumentAnalysisResult,
  LanguageCode,
  ShoppingResult,
  TransparencyMetadata,
} from '../types/blast';

const MODEL_NAME = 'gemini-4-hydrogen';
const FALLBACK_MODEL_NAME = 'gemini-3.5-flash-lite';
const COOLDOWN_MS = 60_000;

let searchQuotaCooldownUntil = 0;
let primaryModelCooldownUntil = 0;

function isTransientUnavailableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('"code":503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('503')
  );
}

function isQuotaOrRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('"code":429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('quota') ||
    msg.includes('429')
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithResilience(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
): Promise<{ response: GenerateContentResponse; searchFallbackUsed: boolean }> {
  const now = Date.now();
  const hasGoogleSearch = Boolean(
    params.config?.tools &&
      Array.isArray(params.config.tools) &&
      params.config.tools.some((t) => 'googleSearch' in t)
  );

  const stripSearchTools = (
    p: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
  ) => {
    if (!p.config) return p;
    const { tools: _tools, ...restConfig } = p.config;
    return { ...p, config: restConfig };
  };

  const tryModels = async (
    reqParams: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
  ): Promise<GenerateContentResponse> => {
    const reqHasSearch = Boolean(
      reqParams.config?.tools &&
        Array.isArray(reqParams.config.tools) &&
        reqParams.config.tools.some((t) => 'googleSearch' in t)
    );
    const usePrimary = Date.now() >= primaryModelCooldownUntil;
    if (usePrimary) {
      try {
        return await ai.models.generateContent({
          model: MODEL_NAME,
          ...reqParams,
        });
      } catch (primaryErr) {
        if (!isTransientUnavailableError(primaryErr) && !isQuotaOrRateLimitError(primaryErr)) {
          throw primaryErr;
        }
        if (reqHasSearch && isQuotaOrRateLimitError(primaryErr)) {
          searchQuotaCooldownUntil = Date.now() + COOLDOWN_MS;
          throw primaryErr;
        }
        primaryModelCooldownUntil = Date.now() + COOLDOWN_MS;
      }
    }

    try {
      return await ai.models.generateContent({
        model: FALLBACK_MODEL_NAME,
        ...reqParams,
      });
    } catch (fallbackErr) {
      if (reqHasSearch && isQuotaOrRateLimitError(fallbackErr)) {
        searchQuotaCooldownUntil = Date.now() + COOLDOWN_MS;
        throw fallbackErr;
      }
      if (!isTransientUnavailableError(fallbackErr)) {
        throw fallbackErr;
      }
      await sleep(1000);
      return await ai.models.generateContent({
        model: FALLBACK_MODEL_NAME,
        ...reqParams,
      });
    }
  };

  if (hasGoogleSearch && now < searchQuotaCooldownUntil) {
    const response = await tryModels(stripSearchTools(params));
    return { response, searchFallbackUsed: true };
  }

  try {
    const response = await tryModels(params);
    return { response, searchFallbackUsed: false };
  } catch (err) {
    if (hasGoogleSearch && isQuotaOrRateLimitError(err)) {
      searchQuotaCooldownUntil = Date.now() + COOLDOWN_MS;
      const response = await tryModels(stripSearchTools(params));
      return { response, searchFallbackUsed: true };
    }
    throw err;
  }
}

const LANGUAGE_DIRECTIVES: Record<LanguageCode, string> = {
  en: 'Respond in clear, natural English.',
  fr: 'Respond in clear, natural French (Français).',
  ar: 'Respond in clear, modern standard Arabic (العربية الفصحى الواضحة).',
  ary: 'Respond in authentic, natural Moroccan Darija (الدارجة المغربية بحروف عربية واضحة وبأسلوب عملي ومفهوم).',
};

const SEARCH_FALLBACK_NOTE: Record<LanguageCode, string> = {
  en: 'Live web search grounding was unavailable due to API search quota; verify current prices, stock, or time-sensitive facts directly.',
  fr: 'La recherche web en direct était indisponible en raison du quota ; vérifiez directement les prix actuels, les stocks ou les informations récentes.',
  ar: 'تعذّر استخدام البحث المباشر على الويب بسبب بلوغ الحد الأقصى لحصة البحث؛ يُرجى التحقق مباشرةً من الأسعار أو التوافر أو المعلومات المتغيرة.',
  ary: 'البحث المباشر فـ الويب ما كانش متاح دابا حيت وصل الحد ديال الكوطا؛ من الأحسن تأكد من الأثمنة والتوافر والمعلومات الجديدة مباشرة.',
};

const TRANSPARENCY_RULE = `
CRITICAL AI TRANSPARENCY RULES:
1. Clearly separate VERIFIED FACTS (data directly observed in user-uploaded files, user-provided numbers, or retrieved web search results) from ESTIMATES (reasonable market approximations, ranges, or inferred projections).
2. Explicitly list UNCERTAINTIES (anything that cannot be confirmed without live retailer inspection, local legal review, or missing details).
3. Never pretend uncertain or estimated information is confirmed fact. If a specification or price is an estimate, label it explicitly as an estimate.
`;

const ALLOWED_ATTACHMENT_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/csv',
  'text/markdown',
]);

export interface AttachmentPayload {
  name: string;
  mimeType: string;
  base64Data: string;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new HttpError(
      503,
      'Gemini API key is not configured on the server. Please set GEMINI_API_KEY in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function parseJsonFromModelText<T>(rawText: string | undefined): T | null {
  if (!rawText) return null;
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function buildAttachmentParts(attachments: AttachmentPayload[] = []): Part[] {
  const parts: Part[] = [];
  for (const att of attachments.slice(0, 4)) {
    if (!ALLOWED_ATTACHMENT_MIMES.has(att.mimeType)) {
      throw new HttpError(400, `Unsupported file type: ${att.mimeType}`);
    }
    if (typeof att.base64Data !== 'string' || att.base64Data.length > 8_500_000) {
      throw new HttpError(400, `Attachment "${att.name}" exceeds the 6 MB limit.`);
    }
    if (
      att.mimeType === 'text/plain' ||
      att.mimeType === 'text/csv' ||
      att.mimeType === 'text/markdown'
    ) {
      const decoded = Buffer.from(att.base64Data, 'base64').toString('utf8').slice(0, 80_000);
      parts.push({
        text: `[Attached file: ${att.name} (${att.mimeType})]\n${decoded}`,
      });
    } else {
      parts.push({
        inlineData: {
          mimeType: att.mimeType,
          data: att.base64Data,
        },
      });
    }
  }
  return parts;
}

function extractGroundingCitations(response: GenerateContentResponse): CitationSource[] {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  return extractSafeCitations(chunks);
}

function mapGeminiError(err: unknown): HttpError {
  if (err instanceof HttpError) return err;
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403')) {
    return new HttpError(
      403,
      'Gemini API authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.'
    );
  }
  if (isTransientUnavailableError(err)) {
    return new HttpError(
      503,
      'The AI service is temporarily experiencing high demand. Please wait a few seconds and click Retry.'
    );
  }
  if (isQuotaOrRateLimitError(err)) {
    return new HttpError(
      429,
      'Gemini API rate limit reached. Please wait a moment and try again.'
    );
  }
  return new HttpError(502, `AI service error: ${message}`);
}

export async function runDecisionChat(params: {
  message: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  attachments?: AttachmentPayload[];
  language: LanguageCode;
  useWebSearch: boolean;
}): Promise<{ answer: string; transparency: TransparencyMetadata }> {
  try {
    const ai = getAiClient();
    const systemInstruction = `You are BLAST, an intelligent everyday decision assistant.
${LANGUAGE_DIRECTIVES[params.language]}
${TRANSPARENCY_RULE}
Return ONLY a valid JSON object with this exact shape:
{
  "answer": "Clear, structured Markdown explanation answering the user's decision question directly and practically.",
  "verifiedFacts": ["Fact 1 verified from user input/file or live search"],
  "estimates": ["Estimate or reasoned inference 1"],
  "uncertainties": ["Thing that remains unconfirmed or needs user verification"]
}`;

    const contents: Array<{ role: 'user' | 'model'; parts: Part[] }> = [];
    for (const turn of (params.history || []).slice(-8)) {
      contents.push({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.content.slice(0, 4000) }],
      });
    }

    const attachmentParts = buildAttachmentParts(params.attachments);
    const userParts: Part[] = [...attachmentParts, { text: params.message.slice(0, 8000) }];
    contents.push({ role: 'user', parts: userParts });

    const { response, searchFallbackUsed } = await generateWithResilience(ai, {
      contents,
      config: {
        systemInstruction,
        ...(params.useWebSearch ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });

    const citations = extractGroundingCitations(response);
    const fallbackNote = searchFallbackUsed ? [SEARCH_FALLBACK_NOTE[params.language]] : [];
    const parsed = parseJsonFromModelText<{
      answer?: string;
      verifiedFacts?: string[];
      estimates?: string[];
      uncertainties?: string[];
    }>(response.text);

    if (parsed && typeof parsed.answer === 'string' && parsed.answer.trim().length > 0) {
      return {
        answer: parsed.answer.trim(),
        transparency: normalizeTransparency(
          {
            verifiedFacts: parsed.verifiedFacts,
            estimates: parsed.estimates,
            uncertainties: [...(parsed.uncertainties || []), ...fallbackNote],
          },
          citations
        ),
      };
    }

    return {
      answer: (response.text ?? 'No response generated.').trim(),
      transparency: normalizeTransparency(
        {
          verifiedFacts: citations.length > 0 ? ['Grounded with live web search results.'] : [],
          estimates: ['Response formatted in free-form explanation.'],
          uncertainties: fallbackNote,
        },
        citations
      ),
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function runSmartComparison(params: {
  items: string[];
  criteria: string;
  language: LanguageCode;
}): Promise<ComparisonResult> {
  try {
    const ai = getAiClient();
    const systemInstruction = `You are BLAST Smart Comparison Engine.
${LANGUAGE_DIRECTIVES[params.language]}
${TRANSPARENCY_RULE}
Compare the provided products/options thoroughly across price, specifications, pros, and cons.
Return ONLY valid JSON matching this schema:
{
  "title": "Short comparison title",
  "summary": "2-sentence overview",
  "specKeys": ["Key 1", "Key 2", "Key 3", "Key 4", "Key 5"],
  "products": [
    {
      "name": "Product Name",
      "priceLabel": "Price string with currency",
      "priceNumeric": 999,
      "priceVerified": true,
      "specs": { "Key 1": "Value", "Key 2": "Value" },
      "pros": ["Pro 1", "Pro 2"],
      "cons": ["Con 1", "Con 2"],
      "bestFor": "Ideal user profile"
    }
  ],
  "recommendation": "Balanced recommendation explaining which option fits which priority",
  "verifiedFacts": ["Verified spec or official price"],
  "estimates": ["Estimated street price or real-world performance expectation"],
  "uncertainties": ["Unconfirmed local availability, regional SKU differences, etc."]
}`;

    const prompt = `Compare these options: ${params.items.join(' | ')}
User priority criteria: ${params.criteria || 'Overall value, reliability, and everyday practicality'}`;

    const { response, searchFallbackUsed } = await generateWithResilience(ai, {
      contents: prompt,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    });

    const citations = extractGroundingCitations(response);
    const fallbackNote = searchFallbackUsed ? [SEARCH_FALLBACK_NOTE[params.language]] : [];
    const parsed = parseJsonFromModelText<
      ComparisonResult & {
        verifiedFacts?: string[];
        estimates?: string[];
        uncertainties?: string[];
      }
    >(response.text);

    if (!parsed || !Array.isArray(parsed.products) || parsed.products.length === 0) {
      throw new HttpError(502, 'Could not structure comparison output. Please refine product names and try again.');
    }

    return {
      title: parsed.title || params.items.join(' vs '),
      summary: parsed.summary || '',
      specKeys: Array.isArray(parsed.specKeys) ? parsed.specKeys.slice(0, 8) : [],
      products: parsed.products.slice(0, 4).map((p) => ({
        name: String(p.name || 'Option'),
        priceLabel: String(p.priceLabel || 'Price varies'),
        priceNumeric: typeof p.priceNumeric === 'number' && Number.isFinite(p.priceNumeric) ? p.priceNumeric : null,
        priceVerified: searchFallbackUsed ? false : Boolean(p.priceVerified),
        specs: p.specs && typeof p.specs === 'object' ? p.specs : {},
        pros: Array.isArray(p.pros) ? p.pros.slice(0, 5) : [],
        cons: Array.isArray(p.cons) ? p.cons.slice(0, 5) : [],
        bestFor: String(p.bestFor || ''),
      })),
      recommendation: parsed.recommendation || '',
      transparency: normalizeTransparency(
        {
          verifiedFacts: parsed.verifiedFacts,
          estimates: parsed.estimates,
          uncertainties: [...(parsed.uncertainties || []), ...fallbackNote],
        },
        citations
      ),
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function runShoppingAdvisor(params: {
  productName: string;
  budget: number;
  offerPrice: number;
  currency: string;
  notes: string;
  language: LanguageCode;
}): Promise<ShoppingResult> {
  try {
    const ai = getAiClient();
    const systemInstruction = `You are BLAST Shopping Assistant.
${LANGUAGE_DIRECTIVES[params.language]}
${TRANSPARENCY_RULE}
Evaluate if the user's product offer is worth considering given their budget, explain trade-offs clearly, and suggest practical alternatives.
"verdict" MUST be one of: "worth_considering", "fair_with_caveats", "consider_alternatives", "insufficient_data".
Return ONLY valid JSON matching:
{
  "productName": "Product name",
  "budgetDisplay": "Formatted budget",
  "offerPriceDisplay": "Formatted offer price",
  "verdict": "worth_considering",
  "verdictHeadline": "Clear one-line verdict",
  "explanation": "Clear explanation of value and budget fit",
  "budgetFitNotes": ["Note 1", "Note 2"],
  "alternatives": [
    {
      "name": "Alternative product",
      "estimatedPrice": "Estimated price range",
      "whyConsider": "Why it may be better value",
      "tradeoff": "Key compromise"
    }
  ],
  "verifiedFacts": ["Fact from user input or search"],
  "estimates": ["Market price estimate or value inference"],
  "uncertainties": ["Things user should verify before paying (warranty, seller, condition)"]
}`;

    const prompt = `Product / Offer: ${params.productName}
Maximum Budget: ${params.budget} ${params.currency}
Listed Offer Price: ${params.offerPrice} ${params.currency}
Usage & Notes: ${params.notes || 'Everyday general usage'}`;

    const { response, searchFallbackUsed } = await generateWithResilience(ai, {
      contents: prompt,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    });

    const citations = extractGroundingCitations(response);
    const fallbackNote = searchFallbackUsed ? [SEARCH_FALLBACK_NOTE[params.language]] : [];
    const parsed = parseJsonFromModelText<
      ShoppingResult & {
        verifiedFacts?: string[];
        estimates?: string[];
        uncertainties?: string[];
      }
    >(response.text);

    if (!parsed || typeof parsed.explanation !== 'string') {
      throw new HttpError(502, 'Could not parse shopping analysis. Please try again.');
    }

    return {
      productName: parsed.productName || params.productName,
      budgetDisplay: parsed.budgetDisplay || `${params.budget} ${params.currency}`,
      offerPriceDisplay: parsed.offerPriceDisplay || `${params.offerPrice} ${params.currency}`,
      verdict: normalizeOfferVerdict(parsed.verdict),
      verdictHeadline: parsed.verdictHeadline || '',
      explanation: parsed.explanation,
      budgetFitNotes: Array.isArray(parsed.budgetFitNotes) ? parsed.budgetFitNotes.slice(0, 6) : [],
      alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 4) : [],
      transparency: normalizeTransparency(
        {
          verifiedFacts: parsed.verifiedFacts,
          estimates: parsed.estimates,
          uncertainties: [...(parsed.uncertainties || []), ...fallbackNote],
        },
        citations
      ),
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function runDailyLifeAssistant(params: {
  goal: string;
  existingTasks: string[];
  language: LanguageCode;
}): Promise<DailyAssistantResult> {
  try {
    const ai = getAiClient();
    const { response } = await generateWithResilience(ai, {
      contents: `Goal / Everyday Problem: ${params.goal}\nExisting Tasks: ${
        params.existingTasks.length > 0 ? params.existingTasks.join('; ') : 'None yet'
      }`,
      config: {
        systemInstruction: `You are BLAST Daily Life Assistant.
${LANGUAGE_DIRECTIVES[params.language]}
${TRANSPARENCY_RULE}
Create a realistic, step-by-step practical plan, actionable suggestions, and concrete tasks.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            planSteps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                },
                required: ['stepNumber', 'title', 'detail', 'timeframe'],
              },
            },
            practicalSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            suggestedTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  notes: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  category: { type: Type.STRING },
                  dueDate: { type: Type.STRING },
                },
                required: ['title', 'notes', 'priority', 'category', 'dueDate'],
              },
            },
            verifiedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimates: { type: Type.ARRAY, items: { type: Type.STRING } },
            uncertainties: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'title',
            'summary',
            'planSteps',
            'practicalSuggestions',
            'suggestedTasks',
            'verifiedFacts',
            'estimates',
            'uncertainties',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as DailyAssistantResult & {
      verifiedFacts?: string[];
      estimates?: string[];
      uncertainties?: string[];
    };

    const normalizePriority = (p: string): 'low' | 'medium' | 'high' =>
      p === 'high' || p === 'low' || p === 'medium' ? p : 'medium';

    return {
      title: parsed.title || 'Action Plan',
      summary: parsed.summary || '',
      planSteps: Array.isArray(parsed.planSteps) ? parsed.planSteps.slice(0, 8) : [],
      practicalSuggestions: Array.isArray(parsed.practicalSuggestions)
        ? parsed.practicalSuggestions.slice(0, 6)
        : [],
      suggestedTasks: Array.isArray(parsed.suggestedTasks)
        ? parsed.suggestedTasks.slice(0, 8).map((t) => ({
            title: String(t.title || '').slice(0, 180),
            notes: String(t.notes || '').slice(0, 800),
            priority: normalizePriority(String(t.priority || 'medium').toLowerCase()),
            category: String(t.category || 'Daily').slice(0, 50),
            dueDate: String(t.dueDate || '').slice(0, 35),
          }))
        : [],
      transparency: normalizeTransparency({
        verifiedFacts: parsed.verifiedFacts,
        estimates: parsed.estimates,
        uncertainties: parsed.uncertainties,
      }),
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function runDocumentAnalysis(params: {
  textContent?: string;
  attachment?: AttachmentPayload;
  question?: string;
  language: LanguageCode;
}): Promise<DocumentAnalysisResult> {
  try {
    const ai = getAiClient();
    const parts: Part[] = [];
    if (params.attachment) {
      parts.push(...buildAttachmentParts([params.attachment]));
    }
    if (params.textContent && params.textContent.trim().length > 0) {
      parts.push({
        text: `[Document Text]\n${params.textContent.slice(0, 80_000)}`,
      });
    }
    if (params.question && params.question.trim().length > 0) {
      parts.push({
        text: `[User Question]\n${params.question.slice(0, 2000)}`,
      });
    }

    const { response } = await generateWithResilience(ai, {
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: `You are BLAST Document Understanding Engine.
${LANGUAGE_DIRECTIVES[params.language]}
${TRANSPARENCY_RULE}
Extract key obligations/dates/numbers directly from the document, decode complicated or legal/technical terms into plain everyday language, summarize clearly, and highlight unconfirmed items.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            documentType: { type: Type.STRING },
            summary: { type: Type.STRING },
            keyFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            complicatedTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  plainExplanation: { type: Type.STRING },
                  contextNote: { type: Type.STRING },
                },
                required: ['term', 'plainExplanation', 'contextNote'],
              },
            },
            actionItems: { type: Type.ARRAY, items: { type: Type.STRING } },
            verifiedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimates: { type: Type.ARRAY, items: { type: Type.STRING } },
            uncertainties: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'title',
            'documentType',
            'summary',
            'keyFacts',
            'complicatedTerms',
            'actionItems',
            'verifiedFacts',
            'estimates',
            'uncertainties',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as DocumentAnalysisResult & {
      verifiedFacts?: string[];
      estimates?: string[];
      uncertainties?: string[];
    };

    return {
      title: parsed.title || 'Document Analysis',
      documentType: parsed.documentType || 'Document',
      summary: parsed.summary || '',
      keyFacts: Array.isArray(parsed.keyFacts) ? parsed.keyFacts.slice(0, 12) : [],
      complicatedTerms: Array.isArray(parsed.complicatedTerms)
        ? parsed.complicatedTerms.slice(0, 10)
        : [],
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems.slice(0, 8) : [],
      transparency: normalizeTransparency({
        verifiedFacts: parsed.verifiedFacts,
        estimates: parsed.estimates,
        uncertainties: parsed.uncertainties,
      }),
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

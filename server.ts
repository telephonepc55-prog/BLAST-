import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { ALLOWED_LANGUAGES } from './src/lib/decisionLogic';
import {
  AttachmentPayload,
  HttpError,
  runDailyLifeAssistant,
  runDecisionChat,
  runDocumentAnalysis,
  runShoppingAdvisor,
  runSmartComparison,
} from './src/server/geminiService';
import { LanguageCode } from './src/types/blast';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function validateLanguage(raw: unknown): LanguageCode {
  if (typeof raw === 'string' && ALLOWED_LANGUAGES.includes(raw as LanguageCode)) {
    return raw as LanguageCode;
  }
  return 'en';
}

function sendError(res: Response, err: unknown) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  res.status(500).json({ error: message });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const key = process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      aiConfigured: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { message, history, attachments, language, useWebSearch } = req.body ?? {};
      if (typeof message !== 'string' || message.trim().length === 0) {
        throw new HttpError(400, 'Please enter a message or question.');
      }
      const safeHistory = Array.isArray(history)
        ? history.filter(
            (h): h is { role: 'user' | 'assistant'; content: string } =>
              Boolean(h) &&
              (h.role === 'user' || h.role === 'assistant') &&
              typeof h.content === 'string'
          )
        : [];
      const safeAttachments = Array.isArray(attachments)
        ? (attachments as AttachmentPayload[])
        : [];

      const result = await runDecisionChat({
        message: message.trim(),
        history: safeHistory,
        attachments: safeAttachments,
        language: validateLanguage(language),
        useWebSearch: Boolean(useWebSearch),
      });
      res.json(result);
    } catch (err) {
      sendError(res, err);
    }
  });

  app.post('/api/ai/compare', async (req: Request, res: Response) => {
    try {
      const { items, criteria, language } = req.body ?? {};
      if (!Array.isArray(items) || items.length < 2) {
        throw new HttpError(400, 'Please provide at least 2 products or options to compare.');
      }
      const cleanItems = items
        .filter((i): i is string => typeof i === 'string' && i.trim().length > 0)
        .map((i) => i.trim().slice(0, 120))
        .slice(0, 4);
      if (cleanItems.length < 2) {
        throw new HttpError(400, 'Please provide at least 2 valid product names.');
      }

      const result = await runSmartComparison({
        items: cleanItems,
        criteria: typeof criteria === 'string' ? criteria.trim().slice(0, 600) : '',
        language: validateLanguage(language),
      });
      res.json(result);
    } catch (err) {
      sendError(res, err);
    }
  });

  app.post('/api/ai/shopping', async (req: Request, res: Response) => {
    try {
      const { productName, budget, offerPrice, currency, notes, language } = req.body ?? {};
      if (typeof productName !== 'string' || productName.trim().length === 0) {
        throw new HttpError(400, 'Please enter a product or offer description.');
      }
      const numBudget = Number(budget);
      const numOffer = Number(offerPrice);
      if (!Number.isFinite(numBudget) || numBudget <= 0) {
        throw new HttpError(400, 'Please enter a valid positive budget.');
      }
      if (!Number.isFinite(numOffer) || numOffer < 0) {
        throw new HttpError(400, 'Please enter a valid offer price.');
      }

      const result = await runShoppingAdvisor({
        productName: productName.trim().slice(0, 300),
        budget: numBudget,
        offerPrice: numOffer,
        currency: typeof currency === 'string' ? currency.trim().slice(0, 10) || 'USD' : 'USD',
        notes: typeof notes === 'string' ? notes.trim().slice(0, 800) : '',
        language: validateLanguage(language),
      });
      res.json(result);
    } catch (err) {
      sendError(res, err);
    }
  });

  app.post('/api/ai/daily', async (req: Request, res: Response) => {
    try {
      const { goal, existingTasks, language } = req.body ?? {};
      if (typeof goal !== 'string' || goal.trim().length === 0) {
        throw new HttpError(400, 'Please describe the problem or goal you want to plan.');
      }
      const safeTasks = Array.isArray(existingTasks)
        ? existingTasks
            .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
            .slice(0, 20)
        : [];

      const result = await runDailyLifeAssistant({
        goal: goal.trim().slice(0, 2000),
        existingTasks: safeTasks,
        language: validateLanguage(language),
      });
      res.json(result);
    } catch (err) {
      sendError(res, err);
    }
  });

  app.post('/api/ai/document', async (req: Request, res: Response) => {
    try {
      const { textContent, attachment, question, language } = req.body ?? {};
      const hasText = typeof textContent === 'string' && textContent.trim().length > 0;
      const hasAttachment = Boolean(attachment && typeof attachment.base64Data === 'string');
      if (!hasText && !hasAttachment) {
        throw new HttpError(400, 'Please upload a document or paste document text to analyze.');
      }

      const result = await runDocumentAnalysis({
        textContent: hasText ? textContent.trim() : undefined,
        attachment: hasAttachment ? (attachment as AttachmentPayload) : undefined,
        question: typeof question === 'string' ? question.trim() : undefined,
        language: validateLanguage(language),
      });
      res.json(result);
    } catch (err) {
      sendError(res, err);
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`BLAST server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start BLAST server:', err);
  process.exit(1);
});

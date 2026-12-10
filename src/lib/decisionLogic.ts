import {
  CitationSource,
  DecisionKind,
  LanguageCode,
  OfferVerdict,
  TransparencyMetadata,
  WorkspaceDecision,
  WorkspaceTask,
} from '../types/blast';

export const BLUEPRINT_LIMITS = {
  idMax: 128,
  titleMax: 200,
  summaryMax: 2000,
  notesMax: 1000,
  categoryMax: 60,
  dueDateMax: 40,
  displayNameMax: 120,
  emailMax: 200,
} as const;

export const ALLOWED_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const ALLOWED_LANGUAGES: readonly LanguageCode[] = ['en', 'fr', 'ar', 'ary'];
export const ALLOWED_DECISION_KINDS: readonly DecisionKind[] = [
  'chat',
  'comparison',
  'shopping',
  'daily',
  'document',
];
export const ALLOWED_PRIORITIES = ['low', 'medium', 'high'] as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  const sliced = cleaned.slice(0, BLUEPRINT_LIMITS.idMax);
  if (sliced.length === 0) {
    return `item_${Date.now()}`;
  }
  return sliced;
}

export function clampString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function generateSafeId(prefix: string): string {
  const safePrefix = sanitizeId(prefix).slice(0, 24);
  const rand = Math.random().toString(36).slice(2, 10);
  return `${safePrefix}_${Date.now()}_${rand}`.slice(0, BLUEPRINT_LIMITS.idMax);
}

export function validateDecisionFields(input: {
  id: string;
  ownerId: string;
  kind: DecisionKind;
  title: string;
  summary: string;
  language: LanguageCode;
  isFavorite: boolean;
  data: Record<string, unknown>;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!ALLOWED_ID_REGEX.test(input.id) || input.id.length === 0 || input.id.length > BLUEPRINT_LIMITS.idMax) {
    errors.push('Invalid decision id');
  }
  if (!ALLOWED_ID_REGEX.test(input.ownerId) || input.ownerId.length === 0 || input.ownerId.length > BLUEPRINT_LIMITS.idMax) {
    errors.push('Invalid ownerId');
  }
  if (!ALLOWED_DECISION_KINDS.includes(input.kind)) {
    errors.push('Invalid decision kind');
  }
  if (!input.title || input.title.length > BLUEPRINT_LIMITS.titleMax) {
    errors.push('Title must be between 1 and 200 characters');
  }
  if (input.summary.length > BLUEPRINT_LIMITS.summaryMax) {
    errors.push('Summary exceeds 2000 characters');
  }
  if (!ALLOWED_LANGUAGES.includes(input.language)) {
    errors.push('Unsupported language code');
  }
  if (typeof input.isFavorite !== 'boolean') {
    errors.push('isFavorite must be boolean');
  }
  if (!input.data || typeof input.data !== 'object' || Array.isArray(input.data)) {
    errors.push('data must be a plain object');
  } else if (Object.keys(input.data).length > 20) {
    errors.push('data map exceeds 20 top-level keys');
  }
  return { valid: errors.length === 0, errors };
}

export function validateTaskFields(input: {
  id: string;
  ownerId: string;
  title: string;
  notes: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  completed: boolean;
  dueDate: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!ALLOWED_ID_REGEX.test(input.id) || input.id.length === 0 || input.id.length > BLUEPRINT_LIMITS.idMax) {
    errors.push('Invalid task id');
  }
  if (!ALLOWED_ID_REGEX.test(input.ownerId) || input.ownerId.length === 0 || input.ownerId.length > BLUEPRINT_LIMITS.idMax) {
    errors.push('Invalid ownerId');
  }
  if (!input.title || input.title.length > BLUEPRINT_LIMITS.titleMax) {
    errors.push('Title must be between 1 and 200 characters');
  }
  if (input.notes.length > BLUEPRINT_LIMITS.notesMax) {
    errors.push('Notes exceed 1000 characters');
  }
  if (!ALLOWED_PRIORITIES.includes(input.priority)) {
    errors.push('Invalid priority');
  }
  if (input.category.length > BLUEPRINT_LIMITS.categoryMax) {
    errors.push('Category exceeds 60 characters');
  }
  if (typeof input.completed !== 'boolean') {
    errors.push('completed must be boolean');
  }
  if (input.dueDate.length > BLUEPRINT_LIMITS.dueDateMax) {
    errors.push('dueDate exceeds 40 characters');
  }
  return { valid: errors.length === 0, errors };
}

export function parseComparisonItemsInput(raw: string): string[] {
  return raw
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 4);
}

export interface BudgetMetrics {
  budget: number;
  offerPrice: number;
  difference: number;
  percentOfBudget: number | null;
  withinBudget: boolean;
}

export function calculateBudgetMetrics(budget: number, offerPrice: number): BudgetMetrics {
  const safeBudget = Number.isFinite(budget) && budget > 0 ? budget : 0;
  const safeOffer = Number.isFinite(offerPrice) && offerPrice >= 0 ? offerPrice : 0;
  const difference = safeBudget - safeOffer;
  const percentOfBudget =
    safeBudget > 0 ? Math.round((safeOffer / safeBudget) * 1000) / 10 : null;
  return {
    budget: safeBudget,
    offerPrice: safeOffer,
    difference,
    percentOfBudget,
    withinBudget: safeBudget > 0 ? safeOffer <= safeBudget : false,
  };
}

export function extractSafeCitations(
  rawChunks: unknown[] | undefined | null
): CitationSource[] {
  if (!Array.isArray(rawChunks)) return [];
  const seen = new Set<string>();
  const results: CitationSource[] = [];
  for (const chunk of rawChunks) {
    if (!chunk || typeof chunk !== 'object') continue;
    const web = (chunk as { web?: { uri?: unknown; title?: unknown } }).web;
    if (!web || typeof web.uri !== 'string') continue;
    try {
      const parsed = new URL(web.uri);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
      if (seen.has(parsed.href)) continue;
      seen.add(parsed.href);
      results.push({
        uri: parsed.href,
        title:
          typeof web.title === 'string' && web.title.trim().length > 0
            ? web.title.trim().slice(0, 140)
            : parsed.hostname,
      });
    } catch {
      continue;
    }
  }
  return results.slice(0, 8);
}

export function filterWorkspaceDecisions(
  decisions: WorkspaceDecision[],
  options: {
    searchQuery: string;
    kindFilter: 'all' | DecisionKind;
    favoritesOnly: boolean;
  }
): WorkspaceDecision[] {
  const query = options.searchQuery.trim().toLowerCase();
  return decisions
    .filter((item) => {
      if (options.favoritesOnly && !item.isFavorite) return false;
      if (options.kindFilter !== 'all' && item.kind !== options.kindFilter) return false;
      if (query.length > 0) {
        const hay = `${item.title} ${item.summary} ${item.kind}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    })
    .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
}

export function sortWorkspaceTasks(tasks: WorkspaceTask[]): WorkspaceTask[] {
  const priorityOrder: Record<WorkspaceTask['priority'], number> = {
    high: 0,
    medium: 1,
    low: 2,
  };
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return b.updatedAtMs - a.updatedAtMs;
  });
}

export function normalizeTransparency(
  raw: Partial<TransparencyMetadata> | undefined,
  fallbackCitations: CitationSource[] = []
): TransparencyMetadata {
  const toStringArray = (val: unknown): string[] =>
    Array.isArray(val)
      ? val
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim())
          .slice(0, 8)
      : [];

  const rawCitations = Array.isArray(raw?.citations)
    ? raw.citations.filter(
        (c): c is CitationSource =>
          Boolean(c) &&
          typeof c.uri === 'string' &&
          (c.uri.startsWith('https://') || c.uri.startsWith('http://'))
      )
    : [];

  const mergedCitations = [...rawCitations];
  for (const fc of fallbackCitations) {
    if (!mergedCitations.some((c) => c.uri === fc.uri)) {
      mergedCitations.push(fc);
    }
  }

  return {
    verifiedFacts: toStringArray(raw?.verifiedFacts),
    estimates: toStringArray(raw?.estimates),
    uncertainties: toStringArray(raw?.uncertainties),
    citations: mergedCitations.slice(0, 8),
  };
}

export function normalizeOfferVerdict(raw: unknown): OfferVerdict {
  if (
    raw === 'worth_considering' ||
    raw === 'fair_with_caveats' ||
    raw === 'consider_alternatives' ||
    raw === 'insufficient_data'
  ) {
    return raw;
  }
  return 'insufficient_data';
}

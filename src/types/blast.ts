export type LanguageCode = 'en' | 'fr' | 'ar' | 'ary';

export type DecisionMode =
  | 'chat'
  | 'comparison'
  | 'shopping'
  | 'daily'
  | 'document'
  | 'workspace';

export type DecisionKind = 'chat' | 'comparison' | 'shopping' | 'daily' | 'document';

export interface CitationSource {
  title: string;
  uri: string;
}

export interface TransparencyMetadata {
  verifiedFacts: string[];
  estimates: string[];
  uncertainties: string[];
  citations: CitationSource[];
}

export interface ChatAttachment {
  name: string;
  mimeType: string;
  sizeBytes: number;
  base64Data: string;
  previewText?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachmentNames?: string[];
  transparency?: TransparencyMetadata;
  createdAt: string;
}

export interface ComparedProduct {
  name: string;
  priceLabel: string;
  priceNumeric: number | null;
  priceVerified: boolean;
  specs: Record<string, string>;
  pros: string[];
  cons: string[];
  bestFor: string;
}

export interface ComparisonResult {
  title: string;
  summary: string;
  specKeys: string[];
  products: ComparedProduct[];
  recommendation: string;
  transparency: TransparencyMetadata;
}

export interface ShoppingAlternative {
  name: string;
  estimatedPrice: string;
  whyConsider: string;
  tradeoff: string;
}

export type OfferVerdict =
  | 'worth_considering'
  | 'fair_with_caveats'
  | 'consider_alternatives'
  | 'insufficient_data';

export interface ShoppingResult {
  productName: string;
  budgetDisplay: string;
  offerPriceDisplay: string;
  verdict: OfferVerdict;
  verdictHeadline: string;
  explanation: string;
  budgetFitNotes: string[];
  alternatives: ShoppingAlternative[];
  transparency: TransparencyMetadata;
}

export interface DailyPlanStep {
  stepNumber: number;
  title: string;
  detail: string;
  timeframe: string;
}

export interface SuggestedTaskInput {
  title: string;
  notes: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  dueDate: string;
}

export interface DailyAssistantResult {
  title: string;
  summary: string;
  planSteps: DailyPlanStep[];
  practicalSuggestions: string[];
  suggestedTasks: SuggestedTaskInput[];
  transparency: TransparencyMetadata;
}

export interface DocumentTerm {
  term: string;
  plainExplanation: string;
  contextNote: string;
}

export interface DocumentAnalysisResult {
  title: string;
  documentType: string;
  summary: string;
  keyFacts: string[];
  complicatedTerms: DocumentTerm[];
  actionItems: string[];
  transparency: TransparencyMetadata;
}

export interface WorkspaceDecision {
  id: string;
  ownerId: string;
  kind: DecisionKind;
  title: string;
  summary: string;
  language: LanguageCode;
  isFavorite: boolean;
  data: Record<string, unknown>;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface WorkspaceTask {
  id: string;
  ownerId: string;
  title: string;
  notes: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  completed: boolean;
  dueDate: string;
  createdAtMs: number;
  updatedAtMs: number;
}

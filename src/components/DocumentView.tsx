import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  FileSearch,
  FileText,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { SAMPLE_CONTRACT_TEXT, SAMPLE_DOCUMENT_RESULT } from '../lib/seedData';
import { callDocumentApi, readFileAsAttachment } from '../services/aiClient';
import { ChatAttachment, DocumentAnalysisResult } from '../types/blast';
import { TransparencyPanel } from './TransparencyPanel';

export function DocumentView() {
  const { language, t, saveDecision, openedDecision, setOpenedDecision } = useWorkspace();
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const [textContent, setTextContent] = useState(SAMPLE_CONTRACT_TEXT);
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<DocumentAnalysisResult | null>(SAMPLE_DOCUMENT_RESULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (openedDecision && openedDecision.kind === 'document') {
      const savedDoc = openedDecision.data?.result as DocumentAnalysisResult | undefined;
      if (savedDoc) {
        setResult(savedDoc);
      }
      setOpenedDecision(null);
    }
  }, [openedDecision, setOpenedDecision]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const encoded = await readFileAsAttachment(file);
      setAttachment(encoded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read file.');
    } finally {
      e.target.value = '';
    }
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!attachment && !textContent.trim()) {
      setError('Please upload a document or paste text to analyze.');
      return;
    }
    setError(null);
    setSavedNotice(false);
    setLoading(true);
    try {
      const data = await callDocumentApi({
        textContent: textContent.trim() || undefined,
        attachment: attachment ?? undefined,
        question: question.trim() || undefined,
        language,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document analysis failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    await saveDecision({
      kind: 'document',
      title: result.title,
      summary: result.summary,
      data: { result },
    });
    setSavedNotice(true);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.document.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t.document.subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAttachment(null);
              setTextContent(SAMPLE_CONTRACT_TEXT);
              setResult(SAMPLE_DOCUMENT_RESULT);
              setError(null);
              setSavedNotice(false);
            }}
            className="px-3.5 py-2 text-xs font-medium border border-slate-200 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {t.document.loadSample}
          </button>
          {result && (
            <button
              type="button"
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-slate-200 bg-white text-slate-800 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              {savedNotice ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>{t.header.saved}</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>{t.header.saveToWorkspace}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <form
        onSubmit={(e) => void handleAnalyze(e)}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-5 space-y-2">
            <span className="block text-xs font-semibold text-slate-700">
              {t.document.uploadLabel}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,image/png,image/jpeg,image/webp,text/plain,text/csv,text/markdown"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border border-dashed border-slate-300 rounded-lg p-5 flex flex-col items-center justify-center gap-2 text-center hover:border-blue-400 hover:bg-slate-50/70 transition-colors"
            >
              <Upload className="w-5 h-5 text-slate-500" aria-hidden="true" />
              <span className="text-xs font-medium text-slate-800">
                {attachment ? attachment.name : t.document.uploadLabel}
              </span>
              <span className="text-[11px] text-slate-500">{t.document.uploadHint}</span>
            </button>

            {attachment && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-100 rounded-lg text-xs text-slate-700">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{attachment.name}</span>
                </div>
                <button
                  type="button"
                  aria-label={`${t.common.remove} ${attachment.name}`}
                  onClick={() => setAttachment(null)}
                  className="text-slate-500 hover:text-slate-900 shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="md:col-span-7 space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="doc-paste-text"
                className="block text-xs font-semibold text-slate-700"
              >
                {t.document.pasteLabel}
              </label>
              <textarea
                id="doc-paste-text"
                rows={5}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder={t.document.pastePlaceholder}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="doc-question-input"
                className="block text-xs font-semibold text-slate-700"
              >
                {t.document.questionLabel}
              </label>
              <input
                id="doc-question-input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t.document.questionPlaceholder}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-700">
            {t.common.errorPrefix} {error}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>{t.document.analyzing}</span>
              </>
            ) : (
              <>
                <FileSearch className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.document.analyzeDoc}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6" data-testid="document-results">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-xs text-slate-500">{result.documentType}</div>
            <h2 className="text-lg font-semibold text-slate-900">{result.title}</h2>
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-700">{t.document.summaryTitle}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{result.summary}</p>
            </div>
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">{t.document.keyFactsTitle}</h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {result.keyFacts.map((fact, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {fact}
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">{t.document.actionsTitle}</h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {result.actionItems.map((act, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {act}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {result.complicatedTerms.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">{t.document.termsTitle}</h3>
              <div className="divide-y divide-slate-100">
                {result.complicatedTerms.map((item, idx) => (
                  <div key={idx} className="py-3 grid gap-2 md:grid-cols-12">
                    <div className="md:col-span-3 text-sm font-semibold text-slate-900">
                      {item.term}
                    </div>
                    <div className="md:col-span-5 text-sm text-slate-700 leading-relaxed">
                      {item.plainExplanation}
                    </div>
                    <div className="md:col-span-4 text-xs text-slate-500 leading-relaxed">
                      {item.contextNote}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <TransparencyPanel transparency={result.transparency} />
        </div>
      )}
    </div>
  );
}

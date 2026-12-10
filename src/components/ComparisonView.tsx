import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Loader2,
  Scale,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { parseComparisonItemsInput } from '../lib/decisionLogic';
import { SAMPLE_COMPARISON } from '../lib/seedData';
import { callCompareApi } from '../services/aiClient';
import { ComparisonResult } from '../types/blast';
import { TransparencyPanel } from './TransparencyPanel';

export function ComparisonView() {
  const { language, t, saveDecision, openedDecision, setOpenedDecision } = useWorkspace();
  const [itemsInput, setItemsInput] = useState(
    'MacBook Air M3, ASUS Zenbook 14 OLED, Lenovo Yoga Slim 7'
  );
  const [criteria, setCriteria] = useState(
    'Battery endurance, display clarity, portability, and overall value'
  );
  const [result, setResult] = useState<ComparisonResult | null>(SAMPLE_COMPARISON);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (openedDecision && openedDecision.kind === 'comparison') {
      const savedRes = openedDecision.data?.result as ComparisonResult | undefined;
      if (savedRes) {
        setResult(savedRes);
        setItemsInput(savedRes.products.map((p) => p.name).join(', '));
      }
      setOpenedDecision(null);
    }
  }, [openedDecision, setOpenedDecision]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const items = parseComparisonItemsInput(itemsInput);
    if (items.length < 2) {
      setError('Please enter at least 2 products or options separated by commas or new lines.');
      return;
    }
    setError(null);
    setSavedNotice(false);
    setLoading(true);
    try {
      const data = await callCompareApi({ items, criteria, language });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    await saveDecision({
      kind: 'comparison',
      title: result.title,
      summary: result.summary || result.recommendation,
      data: { result },
    });
    setSavedNotice(true);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.comparison.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t.comparison.subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setResult(SAMPLE_COMPARISON);
              setItemsInput(SAMPLE_COMPARISON.products.map((p) => p.name).join(', '));
              setError(null);
              setSavedNotice(false);
            }}
            className="px-3.5 py-2 text-xs font-medium border border-slate-200 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {t.comparison.loadSample}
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
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="compare-items-input"
              className="block text-xs font-semibold text-slate-700"
            >
              {t.comparison.itemsLabel}
            </label>
            <textarea
              id="compare-items-input"
              rows={2}
              value={itemsInput}
              onChange={(e) => setItemsInput(e.target.value)}
              placeholder={t.comparison.itemsPlaceholder}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="compare-criteria-input"
              className="block text-xs font-semibold text-slate-700"
            >
              {t.comparison.criteriaLabel}
            </label>
            <textarea
              id="compare-criteria-input"
              rows={2}
              value={criteria}
              onChange={(e) => setCriteria(e.target.value)}
              placeholder={t.comparison.criteriaPlaceholder}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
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
                <span>{t.comparison.comparing}</span>
              </>
            ) : (
              <>
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.comparison.runCompare}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6" data-testid="comparison-results">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-slate-900">{result.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{result.summary}</p>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="py-3 px-4 text-xs font-semibold text-slate-600 text-start w-44">
                      Attribute
                    </th>
                    {result.products.map((product, idx) => (
                      <th
                        key={idx}
                        className="py-3 px-4 text-xs font-semibold text-slate-900 text-start min-w-[200px]"
                      >
                        {product.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 text-xs font-medium text-slate-600">
                      {t.comparison.priceRow}
                    </td>
                    {result.products.map((product, idx) => (
                      <td key={idx} className="py-3 px-4 font-mono text-xs text-slate-900 tabular-nums">
                        <div>{product.priceLabel}</div>
                        <div className="text-[11px] font-sans text-slate-500 mt-0.5">
                          {product.priceVerified
                            ? t.comparison.verifiedPrice
                            : t.comparison.estimatedPrice}
                        </div>
                      </td>
                    ))}
                  </tr>

                  {result.specKeys.map((specKey) => (
                    <tr key={specKey} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 text-xs font-medium text-slate-600">{specKey}</td>
                      {result.products.map((product, idx) => (
                        <td key={idx} className="py-3 px-4 text-xs text-slate-800 tabular-nums">
                          {product.specs[specKey] || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}

                  <tr className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 text-xs font-medium text-slate-600">
                      {t.comparison.bestForRow}
                    </td>
                    {result.products.map((product, idx) => (
                      <td key={idx} className="py-3 px-4 text-xs text-slate-700">
                        {product.bestFor || '—'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {result.products.map((product, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-semibold text-slate-900">{product.name}</h3>
                  <p className="text-xs font-mono text-slate-600 tabular-nums mt-0.5">
                    {product.priceLabel}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.comparison.prosTitle}</span>
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {product.pros.map((pro, pIdx) => (
                      <li key={pIdx}>• {pro}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                    <ThumbsDown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.comparison.consTitle}</span>
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {product.cons.map((con, cIdx) => (
                      <li key={cIdx}>• {con}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.comparison.recommendationTitle}
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{result.recommendation}</p>
          </section>

          <TransparencyPanel transparency={result.transparency} />
        </div>
      )}
    </div>
  );
}

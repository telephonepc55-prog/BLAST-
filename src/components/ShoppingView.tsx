import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Loader2,
  ShoppingBag,
} from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { calculateBudgetMetrics } from '../lib/decisionLogic';
import { SAMPLE_SHOPPING_INPUT, SAMPLE_SHOPPING_RESULT } from '../lib/seedData';
import { callShoppingApi } from '../services/aiClient';
import { OfferVerdict, ShoppingResult } from '../types/blast';
import { TransparencyPanel } from './TransparencyPanel';

function VerdictBadge({ verdict, label }: { verdict: OfferVerdict; label: string }) {
  const styles: Record<OfferVerdict, string> = {
    worth_considering: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    fair_with_caveats: 'text-amber-800 bg-amber-50 border-amber-200',
    consider_alternatives: 'text-rose-800 bg-rose-50 border-rose-200',
    insufficient_data: 'text-slate-700 bg-slate-100 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border ${styles[verdict]}`}
    >
      {verdict === 'worth_considering' ? (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}

export function ShoppingView() {
  const { language, t, saveDecision, openedDecision, setOpenedDecision } = useWorkspace();
  const [productName, setProductName] = useState(SAMPLE_SHOPPING_INPUT.productName);
  const [budget, setBudget] = useState(SAMPLE_SHOPPING_INPUT.budget);
  const [offerPrice, setOfferPrice] = useState(SAMPLE_SHOPPING_INPUT.offerPrice);
  const [currency, setCurrency] = useState(SAMPLE_SHOPPING_INPUT.currency);
  const [notes, setNotes] = useState(SAMPLE_SHOPPING_INPUT.notes);
  const [result, setResult] = useState<ShoppingResult | null>(SAMPLE_SHOPPING_RESULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (openedDecision && openedDecision.kind === 'shopping') {
      const savedRes = openedDecision.data?.result as ShoppingResult | undefined;
      if (savedRes) {
        setResult(savedRes);
        setProductName(savedRes.productName);
      }
      setOpenedDecision(null);
    }
  }, [openedDecision, setOpenedDecision]);

  const metrics = calculateBudgetMetrics(Number(budget), Number(offerPrice));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numBudget = Number(budget);
    const numOffer = Number(offerPrice);
    if (!productName.trim()) {
      setError('Please enter a product name.');
      return;
    }
    if (!Number.isFinite(numBudget) || numBudget <= 0) {
      setError('Please enter a valid positive budget.');
      return;
    }
    if (!Number.isFinite(numOffer) || numOffer < 0) {
      setError('Please enter a valid offer price.');
      return;
    }
    setError(null);
    setSavedNotice(false);
    setLoading(true);
    try {
      const data = await callShoppingApi({
        productName: productName.trim(),
        budget: numBudget,
        offerPrice: numOffer,
        currency,
        notes: notes.trim(),
        language,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Shopping evaluation failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    await saveDecision({
      kind: 'shopping',
      title: result.productName,
      summary: result.verdictHeadline || result.explanation,
      data: { result },
    });
    setSavedNotice(true);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.shopping.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t.shopping.subtitle}</p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setProductName(SAMPLE_SHOPPING_INPUT.productName);
              setBudget(SAMPLE_SHOPPING_INPUT.budget);
              setOfferPrice(SAMPLE_SHOPPING_INPUT.offerPrice);
              setCurrency(SAMPLE_SHOPPING_INPUT.currency);
              setNotes(SAMPLE_SHOPPING_INPUT.notes);
              setResult(SAMPLE_SHOPPING_RESULT);
              setError(null);
              setSavedNotice(false);
            }}
            className="px-3.5 py-2 text-xs font-medium border border-slate-200 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {t.shopping.loadSample}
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
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-5 space-y-1.5">
            <label
              htmlFor="shopping-product"
              className="block text-xs font-semibold text-slate-700"
            >
              {t.shopping.productLabel}
            </label>
            <input
              id="shopping-product"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder={t.shopping.productPlaceholder}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label
              htmlFor="shopping-budget"
              className="block text-xs font-semibold text-slate-700"
            >
              {t.shopping.budgetLabel}
            </label>
            <input
              id="shopping-budget"
              type="number"
              min={1}
              step="any"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="shopping-offer"
              className="block text-xs font-semibold text-slate-700"
            >
              {t.shopping.offerPriceLabel}
            </label>
            <input
              id="shopping-offer"
              type="number"
              min={0}
              step="any"
              value={offerPrice}
              onChange={(e) => setOfferPrice(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label
              htmlFor="shopping-currency"
              className="block text-xs font-semibold text-slate-700"
            >
              {t.shopping.currencyLabel}
            </label>
            <select
              id="shopping-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="MAD">MAD</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="shopping-notes"
            className="block text-xs font-semibold text-slate-700"
          >
            {t.shopping.notesLabel}
          </label>
          <input
            id="shopping-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.shopping.notesPlaceholder}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
            <span>
              {t.shopping.budgetLabel}: {metrics.budget.toLocaleString()} {currency}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.shopping.offerPriceLabel}: {metrics.offerPrice.toLocaleString()} {currency}
            </span>
            {metrics.percentOfBudget !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className={metrics.withinBudget ? 'text-emerald-700' : 'text-rose-700'}>
                  {metrics.percentOfBudget}% ({metrics.difference >= 0 ? `+${metrics.difference.toLocaleString()}` : metrics.difference.toLocaleString()} {currency})
                </span>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>{t.shopping.analyzing}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.shopping.analyzeOffer}</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-700">
            {t.common.errorPrefix} {error}
          </p>
        )}
      </form>

      {result && (
        <div className="space-y-6" data-testid="shopping-results">
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-slate-900">{result.productName}</h2>
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {result.offerPriceDisplay} / {result.budgetDisplay}
                </p>
              </div>
              <VerdictBadge
                verdict={result.verdict}
                label={t.shopping.verdictLabels[result.verdict]}
              />
            </div>

            {result.verdictHeadline && (
              <p className="text-sm font-semibold text-slate-800">{result.verdictHeadline}</p>
            )}
            <p className="text-sm text-slate-700 leading-relaxed">{result.explanation}</p>

            {result.budgetFitNotes.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <h3 className="text-xs font-semibold text-slate-700">
                  {t.shopping.budgetFitTitle}
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {result.budgetFitNotes.map((note, idx) => (
                    <li key={idx}>• {note}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {result.alternatives.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                {t.shopping.alternativesTitle}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {result.alternatives.map((alt, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="text-sm font-semibold text-slate-900">{alt.name}</h4>
                      <span className="text-xs font-mono text-slate-600 tabular-nums shrink-0">
                        {alt.estimatedPrice}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{alt.whyConsider}</p>
                    <p className="text-xs text-slate-500 leading-relaxed">{alt.tradeoff}</p>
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

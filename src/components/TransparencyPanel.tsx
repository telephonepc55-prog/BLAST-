import { AlertCircle, CheckCircle2, ExternalLink, HelpCircle } from 'lucide-react';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { TransparencyMetadata } from '../types/blast';

interface TransparencyPanelProps {
  transparency: TransparencyMetadata;
  compact?: boolean;
}

export function TransparencyPanel({ transparency, compact = false }: TransparencyPanelProps) {
  const { t } = useWorkspace();
  const hasAny =
    transparency.verifiedFacts.length > 0 ||
    transparency.estimates.length > 0 ||
    transparency.uncertainties.length > 0 ||
    transparency.citations.length > 0;

  if (!hasAny) return null;

  return (
    <section
      aria-label={t.transparency.heading}
      className={`border border-slate-200 bg-slate-50/70 rounded-xl ${
        compact ? 'p-3.5 space-y-3' : 'p-5 space-y-4'
      }`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
        <h4 className="text-xs font-semibold tracking-wide text-slate-700">
          {t.transparency.heading}
        </h4>
        <span className="text-xs text-slate-500 tabular-nums">
          {transparency.verifiedFacts.length} · {transparency.estimates.length} · {transparency.citations.length}
        </span>
      </div>

      <div className={`grid gap-4 ${compact ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-3'}`}>
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.transparency.verifiedLabel}</span>
          </div>
          {transparency.verifiedFacts.length > 0 ? (
            <ul className="space-y-1 text-xs text-slate-700 leading-relaxed">
              {transparency.verifiedFacts.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-emerald-700 select-none" aria-hidden="true">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">{t.transparency.noVerified}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.transparency.estimatesLabel}</span>
          </div>
          {transparency.estimates.length > 0 ? (
            <ul className="space-y-1 text-xs text-slate-700 leading-relaxed">
              {transparency.estimates.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-amber-700 select-none" aria-hidden="true">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">{t.transparency.noEstimates}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
            <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.transparency.uncertaintiesLabel}</span>
          </div>
          {transparency.uncertainties.length > 0 ? (
            <ul className="space-y-1 text-xs text-slate-700 leading-relaxed">
              {transparency.uncertainties.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-rose-700 select-none" aria-hidden="true">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">{t.transparency.noUncertainties}</p>
          )}
        </div>
      </div>

      {transparency.citations.length > 0 && (
        <div className="pt-2.5 border-t border-slate-200 space-y-1.5">
          <p className="text-xs font-semibold text-slate-700">
            {t.transparency.sourcesLabel}
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {transparency.citations.map((src, idx) => (
              <a
                key={idx}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-700 hover:text-blue-900 hover:underline max-w-xs truncate"
              >
                <span className="truncate">{src.title}</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

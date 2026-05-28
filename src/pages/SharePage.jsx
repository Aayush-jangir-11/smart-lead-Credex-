import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TrendingDown, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import { getAudit, formatCurrency } from '../utils/storage';

// Public view: PII stripped, tools and savings shown
export default function SharePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [audit, setAudit] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const saved = getAudit(id);
    if (!saved) { setNotFound(true); return; }
    // Strip any PII — only pass auditData (no email/company from formData)
    setAudit({ auditData: saved.auditData });
  }, [id]);

  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-center p-6">
        <div>
          <p className="text-6xl mb-4">🔍</p>
          <p className="text-xl font-bold mb-2">Audit not found</p>
          <p className="text-slate-400 mb-6 text-sm">This report may have expired or been removed.</p>
          <button
            onClick={() => navigate('/audit')}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-xl transition-all"
          >
            Run your own audit
          </button>
        </div>
      </div>
    );
  }

  if (!audit) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  const { totalCurrentSpend, totalSavings, totalAnnualSavings, results } = audit.auditData;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Simple nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-slate-950 font-black text-sm">S</div>
            <span className="font-bold tracking-tight">SpendWise AI</span>
          </button>
          <button
            onClick={() => navigate('/audit')}
            className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
          >
            Run your own audit →
          </button>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <p className="text-slate-500 text-sm mb-2">AI spend audit report</p>
          <h1 className="text-3xl font-black tracking-tight mb-6">
            {totalSavings > 0 ? "Here's where the budget is leaking" : 'This team is spending optimally'}
          </h1>

          {totalSavings > 0 ? (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-8 inline-block">
              <p className="text-slate-400 text-sm mb-1">Potential monthly savings</p>
              <p className="font-black text-5xl text-emerald-400">{formatCurrency(totalSavings)}/mo</p>
              <p className="text-slate-400 mt-1">{formatCurrency(totalAnnualSavings)}/year</p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-8 inline-block">
              <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
              <p className="font-bold text-xl">Already optimal</p>
              <p className="text-slate-400 text-sm mt-1">No major savings opportunities found</p>
            </div>
          )}
        </div>

        {/* Tool breakdown (public, simplified) */}
        <div className="space-y-3 mb-10">
          {results.map(r => (
            <div key={r.toolId} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="text-2xl">{r.toolIcon}</span>
              <div className="flex-1">
                <p className="font-bold">{r.toolName}</p>
                <p className="text-slate-400 text-sm">{r.planName} · {r.seats} seat{r.seats > 1 ? 's' : ''}</p>
                {r.recommendations[0] && (
                  <p className="text-slate-500 text-xs mt-1 flex items-center gap-1">
                    <TrendingDown className="w-3 h-3 text-emerald-400" />
                    {r.recommendations[0].title}
                  </p>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold">{formatCurrency(r.currentMonthlyCost)}/mo</p>
                {r.toolSavings > 0 && (
                  <p className="text-emerald-400 text-sm font-medium">-{formatCurrency(r.toolSavings)}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
          <p className="font-black text-2xl mb-2">Check your own AI spend</p>
          <p className="text-slate-400 mb-6 text-sm">Free, 2 minutes, no login. Built by Credex.</p>
          <button
            onClick={() => navigate('/audit')}
            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-3 rounded-xl transition-all"
          >
            Run my free audit <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

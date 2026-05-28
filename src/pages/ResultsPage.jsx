import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  TrendingDown, ArrowRight, Share2, Mail, CheckCircle,
  AlertTriangle, XCircle, ExternalLink, ChevronDown, ChevronUp, Loader2
} from 'lucide-react';
import { getAudit, formatCurrency } from '../utils/storage';
import { generateAuditSummary } from '../utils/aiSummary';

const STATUS_CONFIG = {
  optimal: { color: 'emerald', icon: CheckCircle, label: 'Already optimal' },
  low: { color: 'yellow', icon: AlertTriangle, label: 'Minor savings' },
  medium: { color: 'orange', icon: AlertTriangle, label: 'Savings available' },
  high: { color: 'red', icon: XCircle, label: 'Significant overspend' },
};

function ToolCard({ result }) {
  const [expanded, setExpanded] = useState(result.status !== 'optimal');
  const cfg = STATUS_CONFIG[result.status] || STATUS_CONFIG.optimal;

  const colorMap = {
    emerald: { badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', border: 'border-emerald-500/20', saving: 'text-emerald-400' },
    yellow: { badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', border: 'border-yellow-500/20', saving: 'text-yellow-400' },
    orange: { badge: 'bg-orange-500/10 text-orange-400 border-orange-500/20', border: 'border-orange-500/20', saving: 'text-orange-400' },
    red: { badge: 'bg-red-500/10 text-red-400 border-red-500/20', border: 'border-red-500/20', saving: 'text-red-400' },
  };
  const colors = colorMap[cfg.color];

  return (
    <div className={`bg-slate-900 border rounded-2xl overflow-hidden transition-colors ${result.status === 'optimal' ? 'border-slate-800' : `border ${colors.border}`}`}>
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full p-6 flex items-center gap-4 text-left hover:bg-slate-800/30 transition-colors"
      >
        <span className="text-2xl">{result.toolIcon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-lg">{result.toolName}</h3>
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${colors.badge}`}>
              {cfg.label}
            </span>
          </div>
          <p className="text-slate-400 text-sm mt-0.5">
            {result.planName} · {result.seats} seat{result.seats > 1 ? 's' : ''} · {formatCurrency(result.currentMonthlyCost)}/mo
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          {result.toolSavings > 0 && (
            <p className={`font-black text-xl ${colors.saving}`}>
              -{formatCurrency(result.toolSavings)}/mo
            </p>
          )}
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-500 mt-1 ml-auto" /> : <ChevronDown className="w-4 h-4 text-slate-500 mt-1 ml-auto" />}
        </div>
      </button>

      {expanded && (
        <div className="px-6 pb-6 border-t border-slate-800 pt-5 space-y-4">
          {result.recommendations.length === 0 ? (
            <p className="text-slate-400 text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              You're on the right plan for your team size and use case. No changes recommended.
            </p>
          ) : (
            result.recommendations.map((rec, i) => (
              <div key={i} className="bg-slate-800/50 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-emerald-500/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{rec.title}</p>
                      {rec.savings > 0 && (
                        <span className="text-emerald-400 font-bold text-sm">Save {formatCurrency(rec.savings)}/mo</span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm mt-1 leading-relaxed">{rec.reason}</p>
                  </div>
                </div>
              </div>
            ))
          )}

          {result.credexNote?.show && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
              <p className="text-emerald-300 text-sm leading-relaxed">
                💡 <strong>Credex tip:</strong> {result.credexNote.message}
              </p>
              <a
                href="https://credex.rocks"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 text-sm font-medium mt-3 transition-colors"
              >
                Explore Credex credits <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LeadCaptureModal({ onClose, auditId, totalSavings }) {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);

    // --- WIRE UP: Save to Supabase + send email via Resend ---
    // const { error } = await supabase.from('leads').insert({ email, company, role, audit_id: auditId, savings: totalSavings });
    // await fetch('/api/send-email', { method: 'POST', body: JSON.stringify({ email, auditId, totalSavings }) });
    
    await new Promise(r => setTimeout(r, 800)); // simulated delay
    setLoading(false);
    setSubmitted(true);
  }

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        {!submitted ? (
          <>
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Mail className="w-6 h-6 text-emerald-400" />
              </div>
              <h2 className="font-black text-2xl mb-2">Get your full report</h2>
              <p className="text-slate-400 text-sm">
                We'll email you the complete audit and notify you when new optimizations apply to your stack.
                {totalSavings > 500 && ' Our team will also reach out about Credex credits for your high-savings case.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Honeypot */}
              <input type="text" name="_gotcha" className="hidden" tabIndex="-1" autoComplete="off" />

              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Work email *"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <input
                type="text"
                value={company}
                onChange={e => setCompany(e.target.value)}
                placeholder="Company name (optional)"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <input
                type="text"
                value={role}
                onChange={e => setRole(e.target.value)}
                placeholder="Your role (optional)"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send my report'}
              </button>

              <button type="button" onClick={onClose} className="w-full text-slate-500 hover:text-slate-400 text-sm py-2 transition-colors">
                Skip — I'll just share the URL
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="font-black text-2xl mb-2">Report sent!</h2>
            <p className="text-slate-400 text-sm mb-6">Check your inbox. We'll be in touch{totalSavings > 500 ? ' — your savings opportunity is significant.' : '.'}</p>
            <button onClick={onClose} className="text-emerald-400 font-medium hover:text-emerald-300 transition-colors">
              Back to results
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [audit, setAudit] = useState(null);
  const [summary, setSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const saved = getAudit(id);
    if (!saved) { setNotFound(true); return; }
    setAudit(saved);

    // Generate AI summary
    generateAuditSummary(saved.auditData, saved.formData).then(text => {
      setSummary(text);
      setSummaryLoading(false);
    });

    // Show lead modal after 3 seconds for meaningful savings
    if (saved.auditData?.totalSavings > 0) {
      const timer = setTimeout(() => setShowLeadModal(true), 3500);
      return () => clearTimeout(timer);
    }
  }, [id]);

  function handleShare() {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-center p-6">
        <div>
          <p className="text-slate-400 mb-4">Audit not found. Results are stored locally — they may have been cleared.</p>
          <button onClick={() => navigate('/audit')} className="text-emerald-400 hover:text-emerald-300 font-medium">
            Run a new audit →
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

  const { auditData } = audit;
  const { totalCurrentSpend, totalSavings, totalAnnualSavings, results, overallStatus } = auditData;
  const shareUrl = window.location.href;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* OG meta tags handled via Helmet / server-side in production */}

      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4 sticky top-0 bg-slate-950/90 backdrop-blur z-40">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-slate-950 font-black text-sm">S</div>
            <span className="font-bold text-lg tracking-tight">SpendWise AI</span>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 text-sm text-slate-400 hover:text-white border border-slate-700 hover:border-slate-600 rounded-lg px-3 py-1.5 transition-all"
            >
              <Share2 className="w-4 h-4" />
              {copied ? 'Copied!' : 'Share'}
            </button>
            <button
              onClick={() => setShowLeadModal(true)}
              className="flex items-center gap-2 text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg px-3 py-1.5 transition-all"
            >
              <Mail className="w-4 h-4" />
              Email report
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Hero savings numbers */}
        <div className={`rounded-2xl p-8 mb-8 text-center ${
          totalSavings > 500 ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-600/5 border border-emerald-500/30' :
          totalSavings > 0 ? 'bg-slate-900 border border-slate-700' :
          'bg-slate-900 border border-emerald-500/20'
        }`}>
          {totalSavings > 0 ? (
            <>
              <p className="text-slate-400 text-sm uppercase tracking-widest font-medium mb-2">Potential monthly savings</p>
              <p className="font-black text-6xl sm:text-7xl text-emerald-400 mb-1">
                {formatCurrency(totalSavings)}
              </p>
              <p className="text-slate-400 text-lg mb-4">
                {formatCurrency(totalAnnualSavings)}/year · down from {formatCurrency(totalCurrentSpend)}/mo
              </p>
              {totalSavings > 500 && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-left mt-4">
                  <p className="text-emerald-300 font-semibold text-sm mb-1">🔥 High-savings case</p>
                  <p className="text-emerald-400/80 text-sm">
                    You're spending significantly above optimal. Credex can source discounted AI credits for your stack —
                    teams like yours save 20–40% on top of these audit savings.
                  </p>
                  <a href="https://credex.rocks" target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 text-sm font-bold mt-3 transition-colors">
                    Book a Credex consultation <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </>
          ) : (
            <>
              <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <p className="font-black text-3xl mb-2">You're spending well.</p>
              <p className="text-slate-400">No major optimizations found for your current stack. We'll notify you when this changes.</p>
              <button
                onClick={() => setShowLeadModal(true)}
                className="mt-4 text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                Notify me when new optimizations apply →
              </button>
            </>
          )}
        </div>

        {/* AI-generated summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 bg-purple-500/20 rounded-full flex items-center justify-center">
              <span className="text-xs">✨</span>
            </div>
            <span className="text-sm font-medium text-purple-400">AI-generated audit summary</span>
          </div>
          {summaryLoading ? (
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating personalized summary...
            </div>
          ) : (
            <p className="text-slate-300 leading-relaxed">{summary}</p>
          )}
        </div>

        {/* Per-tool breakdown */}
        <h2 className="font-black text-xl mb-4 tracking-tight">Tool-by-tool breakdown</h2>
        <div className="space-y-3 mb-10">
          {results.map(result => (
            <ToolCard key={result.toolId} result={result} />
          ))}
        </div>

        {/* Spend summary table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-slate-800">
            <h3 className="font-bold">Spend summary</h3>
          </div>
          <table className="w-full">
            <tbody>
              {results.map(r => (
                <tr key={r.toolId} className="border-b border-slate-800/50 last:border-0">
                  <td className="px-6 py-3 text-sm">
                    <span className="mr-2">{r.toolIcon}</span>
                    {r.toolName}
                  </td>
                  <td className="px-6 py-3 text-sm text-slate-400">{r.planName} × {r.seats}</td>
                  <td className="px-6 py-3 text-sm text-right">{formatCurrency(r.currentMonthlyCost)}/mo</td>
                  <td className="px-6 py-3 text-sm text-right text-emerald-400 font-medium">
                    {r.toolSavings > 0 ? `-${formatCurrency(r.toolSavings)}` : '—'}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-800/30">
                <td colSpan="2" className="px-6 py-4 font-bold">Total</td>
                <td className="px-6 py-4 text-right font-bold">{formatCurrency(totalCurrentSpend)}/mo</td>
                <td className="px-6 py-4 text-right font-black text-emerald-400">{totalSavings > 0 ? `-${formatCurrency(totalSavings)}` : '✓'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Share CTA */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
          <p className="font-bold mb-2">Share this audit</p>
          <p className="text-slate-400 text-sm mb-4">Your report has a unique URL. Share it with your team, investors, or anyone who manages your AI budget.</p>
          <div className="flex items-center gap-2 bg-slate-800 rounded-xl px-4 py-3 mb-4">
            <span className="text-slate-400 text-sm flex-1 truncate">{shareUrl}</span>
            <button
              onClick={handleShare}
              className="text-emerald-400 hover:text-emerald-300 font-medium text-sm flex-shrink-0 transition-colors"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <button
            onClick={() => navigate('/audit')}
            className="text-slate-400 hover:text-white text-sm transition-colors"
          >
            ← Run another audit
          </button>
        </div>
      </div>

      {showLeadModal && (
        <LeadCaptureModal
          onClose={() => setShowLeadModal(false)}
          auditId={id}
          totalSavings={totalSavings}
        />
      )}
    </div>
  );
}

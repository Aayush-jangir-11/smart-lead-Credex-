import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowRight, ChevronDown } from 'lucide-react';
import { TOOLS, USE_CASES } from '../data/tools';
import { runAudit } from '../engine/audit';
import { saveFormState, loadFormState, saveAudit, generateId } from '../utils/storage';

const DEFAULT_ENTRY = {
  toolId: 'cursor',
  planId: 'pro',
  seats: 1,
  monthlySpend: '',
  useCase: '',
};

export default function AuditForm() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([{ ...DEFAULT_ENTRY, id: generateId() }]);
  const [teamSize, setTeamSize] = useState(3);
  const [primaryUseCase, setPrimaryUseCase] = useState('coding');
  const [errors, setErrors] = useState({});

  // Load persisted state
  useEffect(() => {
    const saved = loadFormState();
    if (saved) {
      if (saved.entries?.length) setEntries(saved.entries);
      if (saved.teamSize) setTeamSize(saved.teamSize);
      if (saved.primaryUseCase) setPrimaryUseCase(saved.primaryUseCase);
    }
  }, []);

  // Persist state on change
  useEffect(() => {
    saveFormState({ entries, teamSize, primaryUseCase });
  }, [entries, teamSize, primaryUseCase]);

  function updateEntry(id, field, value) {
    setEntries(prev => prev.map(e => {
      if (e.id !== id) return e;
      const updated = { ...e, [field]: value };
      // Auto-select first plan when tool changes
      if (field === 'toolId') {
        const tool = TOOLS[value];
        updated.planId = tool?.plans[0]?.id || '';
        updated.monthlySpend = '';
      }
      return updated;
    }));
  }

  function addEntry() {
    setEntries(prev => [...prev, { ...DEFAULT_ENTRY, id: generateId() }]);
  }

  function removeEntry(id) {
    setEntries(prev => prev.filter(e => e.id !== id));
  }

  function validate() {
    const newErrors = {};
    entries.forEach((entry, i) => {
      const tool = TOOLS[entry.toolId];
      const plan = tool?.plans.find(p => p.id === entry.planId);
      if (plan?.variableCost && !entry.monthlySpend) {
        newErrors[entry.id] = 'Enter your average monthly spend for this API tool.';
      }
      if (!entry.seats || entry.seats < 1) {
        newErrors[`${entry.id}_seats`] = 'Enter at least 1 seat.';
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const audit = runAudit(
      entries.map(e => ({ ...e, seats: Number(e.seats), monthlySpend: Number(e.monthlySpend) || 0 })),
      primaryUseCase,
      Number(teamSize)
    );

    const auditId = generateId();
    saveAudit(auditId, audit, { entries, teamSize, primaryUseCase });
    navigate(`/results/${auditId}`);
  }

  const toolList = Object.values(TOOLS);
  // Deduplicate — only show each tool once
  const usedToolIds = entries.map(e => e.toolId);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-slate-950 font-black text-sm">S</div>
            <span className="font-bold text-lg tracking-tight">SpendWise AI</span>
          </button>
          <span className="text-slate-500 text-sm">Step 1 of 1 — Enter your tools</span>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-black mb-3 tracking-tight">What AI tools are you paying for?</h1>
          <p className="text-slate-400">Add each tool your team uses. We'll analyze your entire stack in seconds.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Team context */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
            <h2 className="font-bold mb-4 text-slate-200">Your team</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Team size (total headcount)</label>
                <input
                  type="number"
                  min="1"
                  value={teamSize}
                  onChange={e => setTeamSize(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-colors"
                  placeholder="e.g. 5"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Primary use case</label>
                <div className="relative">
                  <select
                    value={primaryUseCase}
                    onChange={e => setPrimaryUseCase(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-colors pr-10"
                  >
                    {USE_CASES.map(uc => (
                      <option key={uc.id} value={uc.id}>{uc.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Tool entries */}
          <div className="space-y-3">
            {entries.map((entry, index) => {
              const tool = TOOLS[entry.toolId];
              const plan = tool?.plans.find(p => p.id === entry.planId);
              const isVariable = plan?.variableCost;

              return (
                <div key={entry.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-slate-400">Tool #{index + 1}</span>
                    {entries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEntry(entry.id)}
                        className="text-slate-600 hover:text-red-400 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Tool selector */}
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Tool</label>
                      <div className="relative">
                        <select
                          value={entry.toolId}
                          onChange={e => updateEntry(entry.id, 'toolId', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-colors pr-10"
                        >
                          {toolList.map(t => (
                            <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    {/* Plan selector */}
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Plan</label>
                      <div className="relative">
                        <select
                          value={entry.planId}
                          onChange={e => updateEntry(entry.id, 'planId', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-colors pr-10"
                        >
                          {tool?.plans.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name}{!p.variableCost ? ` — $${p.pricePerSeat}/seat/mo` : ' (variable)'}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    {/* Seats */}
                    {!isVariable && (
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Seats / licenses</label>
                        <input
                          type="number"
                          min="1"
                          value={entry.seats}
                          onChange={e => updateEntry(entry.id, 'seats', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-colors"
                          placeholder="1"
                        />
                        {errors[`${entry.id}_seats`] && (
                          <p className="text-red-400 text-xs mt-1">{errors[`${entry.id}_seats`]}</p>
                        )}
                      </div>
                    )}

                    {/* Monthly spend (variable / override) */}
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        {isVariable ? 'Avg monthly spend ($)' : 'Actual monthly spend (optional)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={entry.monthlySpend}
                        onChange={e => updateEntry(entry.id, 'monthlySpend', e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-colors"
                        placeholder={isVariable ? 'e.g. 150' : 'Leave blank to calculate'}
                      />
                      {errors[entry.id] && (
                        <p className="text-red-400 text-xs mt-1">{errors[entry.id]}</p>
                      )}
                    </div>

                    {/* Use case override */}
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Use case (optional override)</label>
                      <div className="relative">
                        <select
                          value={entry.useCase}
                          onChange={e => updateEntry(entry.id, 'useCase', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-colors pr-10"
                        >
                          <option value="">Same as primary ({USE_CASES.find(u => u.id === primaryUseCase)?.label})</option>
                          {USE_CASES.map(uc => (
                            <option key={uc.id} value={uc.id}>{uc.label}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Cost preview */}
                  {!isVariable && plan && entry.seats > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-sm text-slate-500">Calculated cost</span>
                      <span className="font-bold text-emerald-400">
                        ${(plan.pricePerSeat * Number(entry.seats)).toLocaleString()}/mo
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add tool button */}
          <button
            type="button"
            onClick={addEntry}
            className="w-full border-2 border-dashed border-slate-700 hover:border-emerald-500/50 rounded-2xl p-4 text-slate-500 hover:text-emerald-400 transition-all flex items-center justify-center gap-2 font-medium"
          >
            <Plus className="w-4 h-4" />
            Add another tool
          </button>

          {/* Honeypot (abuse protection) */}
          <input type="text" name="_gotcha" className="hidden" tabIndex="-1" autoComplete="off" />

          {/* Submit */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg px-8 py-4 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20"
            >
              Run my free audit
              <ArrowRight className="w-5 h-5" />
            </button>
            <p className="text-center text-slate-600 text-sm mt-3">No email required to see your results</p>
          </div>
        </form>
      </div>
    </div>
  );
}

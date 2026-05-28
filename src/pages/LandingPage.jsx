import { useNavigate } from 'react-router-dom';
import { ArrowRight, TrendingDown, Zap, Shield, Share2 } from 'lucide-react';

const features = [
  { icon: TrendingDown, title: 'Instant savings analysis', desc: 'See exactly where you\'re overpaying across every AI tool in your stack.' },
  { icon: Zap, title: 'AI-powered summary', desc: 'Get a personalized CFO-grade audit narrative, not just numbers.' },
  { icon: Shield, title: 'No login required', desc: 'Run your audit in 2 minutes. Email optional — value first, always.' },
  { icon: Share2, title: 'Shareable report', desc: 'Every audit gets a unique URL. Send it to your team or investors.' },
];

const tools = ['Cursor', 'Claude', 'ChatGPT', 'Copilot', 'Gemini', 'Windsurf', 'OpenAI API', 'Anthropic API'];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-slate-950 font-black text-sm">S</div>
            <span className="font-bold text-lg tracking-tight">SpendWise AI</span>
          </div>
          <button
            onClick={() => navigate('/audit')}
            className="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
          >
            Start audit →
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-24 pb-16 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 text-emerald-400 text-sm font-medium mb-8">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            Free · No login · 2 minutes
          </div>

          <h1 className="text-5xl sm:text-6xl font-black tracking-tight mb-6 leading-[1.05]">
            Your team is probably
            <br />
            <span className="text-emerald-400">overpaying for AI.</span>
          </h1>

          <p className="text-xl text-slate-400 mb-10 leading-relaxed max-w-2xl mx-auto">
            The free audit tool for startup founders and engineering managers.
            Find out exactly where your AI spend is leaking — and what to do about it.
          </p>

          <button
            onClick={() => navigate('/audit')}
            className="inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg px-8 py-4 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-500/20"
          >
            Run my free AI audit
            <ArrowRight className="w-5 h-5" />
          </button>

          <p className="text-slate-500 text-sm mt-4">
            No credit card. No account. Just answers.
          </p>
        </div>
      </section>

      {/* Tool logos */}
      <section className="px-6 py-8 border-y border-slate-800/50">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-slate-500 text-sm mb-6 uppercase tracking-widest font-medium">Covers every major AI tool</p>
          <div className="flex flex-wrap justify-center gap-3">
            {tools.map(tool => (
              <span key={tool} className="bg-slate-800/60 border border-slate-700/50 rounded-lg px-4 py-2 text-slate-300 text-sm font-medium">
                {tool}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-black text-center mb-14 tracking-tight">
            What you get in 2 minutes
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="font-bold text-lg mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof (mocked) */}
      <section className="px-6 py-16 border-t border-slate-800">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-slate-500 text-xs mb-8 uppercase tracking-widest">— Mocked social proof —</p>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { quote: 'Found $840/mo in savings in under 3 minutes. Switched from Copilot Enterprise to Windsurf and haven\'t looked back.', name: 'Alex T.', role: 'CTO, Series A startup' },
              { quote: 'We were on ChatGPT Team for 2 people. This told us immediately to downgrade. $120/year saved for free.', name: 'Priya M.', role: 'Solo founder' },
              { quote: 'The Credex recommendation saved us 30% on Claude credits vs retail. Should have done this audit months ago.', name: 'James R.', role: 'Eng. Manager' },
            ].map(({ quote, name, role }) => (
              <div key={name} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <p className="text-slate-300 text-sm leading-relaxed mb-4">"{quote}"</p>
                <p className="font-semibold text-sm">{name}</p>
                <p className="text-slate-500 text-xs">{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="text-4xl font-black mb-4 tracking-tight">Ready to stop overpaying?</h2>
          <p className="text-slate-400 mb-8">Takes 2 minutes. Completely free.</p>
          <button
            onClick={() => navigate('/audit')}
            className="inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg px-8 py-4 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            Start your free audit
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-6 py-8 text-center text-slate-600 text-sm">
        <p>SpendWise AI — A free tool by <a href="https://credex.rocks" className="text-slate-500 hover:text-slate-400 underline">Credex</a></p>
      </footer>
    </div>
  );
}

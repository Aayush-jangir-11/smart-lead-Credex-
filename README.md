# SpendWise AI — Free AI Spend Audit for Startups

SpendWise AI is a free tool for startup founders and engineering managers to audit their team's AI tool spend. Input your tools, plans, and seat counts — get an instant breakdown of where you're overpaying and what to switch.

## Screenshots / Demo
*Deploy and add screenshots here.*

## Quick Start

```bash
npm install
cp .env.example .env.local   # Add VITE_ANTHROPIC_API_KEY (optional)
npm run dev
```

Visit `http://localhost:5173`

## Deploy (Vercel)
```bash
npm run build
vercel --prod
```

## Decisions

1. **Vite + React JS over Next.js**: No SSR needed for MVP — all audit logic runs client-side. Vite's instant HMR makes iteration faster.
2. **localStorage for persistence**: No backend required for form state. Audits stored locally keep the demo zero-infrastructure. Wire Supabase for production lead storage.
3. **Rule-based audit engine (no AI)**: The audit math uses hardcoded rules — defensible, auditable, and free to run. AI is used only for the personalized summary paragraph.
4. **Email after value, never before**: Lead capture modal triggers after 3.5s on the results page — user has already seen their savings number.
5. **Honeypot over CAPTCHA**: Honeypot field catches bots without degrading UX. Rate limiting should be added at the edge (Cloudflare/Vercel middleware) for production.

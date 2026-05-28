const ANTHROPIC_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export async function generateAuditSummary(auditReport, formData) {
  const { totalCurrentSpend, totalSavings, results, primaryUseCase, teamSize } = auditReport;

  // Build a concise context for the prompt
  const toolsSummary = results.map(r =>
    `${r.toolName} (${r.planName}, ${r.seats} seat${r.seats > 1 ? 's' : ''}, $${r.currentMonthlyCost}/mo) → ${r.recommendations.length > 0 ? r.recommendations[0].title : 'already optimal'}`
  ).join('; ');

  const prompt = `You are an AI spend advisor writing a concise, personalized audit summary for a startup team.

Context:
- Team size: ${teamSize} people
- Primary use case: ${primaryUseCase}
- Current AI tool spend: $${totalCurrentSpend}/month
- Potential monthly savings: $${totalSavings}
- Tools analyzed: ${toolsSummary}

Write a 80-100 word personalized summary paragraph that:
1. Acknowledges their current stack specifically (name the tools)
2. Calls out the biggest savings opportunity in plain English
3. Ends with one concrete next step
4. Sounds like a smart CFO advisor, not a marketing bot

Be direct and specific. No fluff. No bullet points. Plain paragraph only.`;

  if (!ANTHROPIC_API_KEY) {
    return getFallbackSummary(auditReport);
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 200,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) throw new Error(`API error: ${response.status}`);
    const data = await response.json();
    return data.content?.[0]?.text || getFallbackSummary(auditReport);
  } catch (err) {
    console.warn('Anthropic API call failed, using fallback:', err.message);
    return getFallbackSummary(auditReport);
  }
}

function getFallbackSummary(auditReport) {
  const { totalCurrentSpend, totalSavings, results, primaryUseCase, teamSize } = auditReport;
  const topTool = results.sort((a, b) => b.toolSavings - a.toolSavings)[0];

  if (totalSavings === 0) {
    const toolNames = results.map(r => r.toolName).join(' and ');
    return `Your ${teamSize}-person team is running a lean AI stack with ${toolNames}. Based on your ${primaryUseCase} focus and current plans, you're already making good choices — no major optimizations found. Keep an eye on seat counts as your team grows, since plan tiers can tip unexpectedly at 5+ seats.`;
  }

  const topSaving = topTool?.recommendations?.[0];
  return `Your team is spending $${totalCurrentSpend}/month on AI tools. The biggest opportunity is ${topTool?.toolName}: ${topSaving?.reason || 'a plan adjustment could save significantly'}. In total, you could save $${totalSavings}/month ($${totalSavings * 12}/year) by making these changes. Start with the highest-impact change first — it takes under 10 minutes to downgrade or switch plans.`;
}

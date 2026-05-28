import { TOOLS } from '../data/tools';

// Alternative tool recommendations per use case
const ALTERNATIVES = {
  cursor: {
    coding: {
      toolId: 'windsurf', planId: 'pro',
      reason: 'Windsurf Pro ($15/seat) provides comparable AI completions and chat for 25% less than Cursor Pro.'
    },
  },
  github_copilot: {
    coding: {
      toolId: 'windsurf', planId: 'pro',
      reason: 'Windsurf Pro ($15/seat) offers stronger context-aware completions than Copilot Individual, at similar pricing. Teams on Copilot Enterprise save $24/seat/mo.'
    },
  },
  chatgpt: {
    writing: {
      toolId: 'claude', planId: 'pro',
      reason: 'Claude Pro ($20/seat) consistently outperforms ChatGPT on long-form writing, tone control, and instruction following — at the same price.'
    },
    research: {
      toolId: 'claude', planId: 'pro',
      reason: 'Claude Pro has a 200K token context window, significantly better than ChatGPT Plus for analyzing long documents and research papers.'
    },
    coding: {
      toolId: 'cursor', planId: 'pro',
      reason: 'Cursor Pro ($20/seat) is purpose-built for coding with deep IDE integration, outperforming ChatGPT for engineering workflows.'
    },
    data: {
      toolId: 'claude', planId: 'pro',
      reason: 'Claude Pro excels at structured data analysis, CSV interpretation, and long-context reasoning for data tasks.'
    },
  },
  gemini: {
    writing: {
      toolId: 'claude', planId: 'pro',
      reason: 'Claude Pro ($20/seat) rates higher on writing quality benchmarks and handles nuanced style instructions better than Gemini Advanced.'
    },
    research: {
      toolId: 'claude', planId: 'pro',
      reason: 'Claude Pro\'s larger context window and superior document comprehension make it better suited for research-heavy workflows.'
    },
  },
};

// Plan downgrade recommendations
function checkPlanFit(toolId, planId, seats) {
  const tool = TOOLS[toolId];
  const plans = tool.plans;
  const currentPlan = plans.find(p => p.id === planId);
  if (!currentPlan) return null;

  const downgrades = {
    claude: {
      team: seats <= 2
        ? { planId: 'pro', savings: (30 - 20) * seats, reason: `Claude Team ($30/seat) adds admin features you won't use with ${seats} seat(s). Pro ($20/seat) gives the same model access.` }
        : null,
      max_100: seats > 1
        ? { planId: 'pro', savings: (100 - 20) * seats, reason: 'Claude Max is designed for heavy individual power users. Pro ($20/seat) covers most team workflows at 80% less cost.' }
        : null,
      max_200: seats > 1
        ? { planId: 'pro', savings: (200 - 20) * seats, reason: 'Claude Max ($200) for multiple seats is rarely justified. Pro ($20/seat) handles the vast majority of team use cases.' }
        : null,
    },
    chatgpt: {
      team: seats <= 2
        ? { planId: 'plus', savings: (30 - 20) * seats, reason: `ChatGPT Team ($30/seat) collaboration features aren't valuable for ${seats} seat(s). Plus ($20/seat) is identical for small teams.` }
        : null,
      enterprise: seats < 10
        ? { planId: 'team', savings: (60 - 30) * seats, reason: `ChatGPT Enterprise ($60/seat) is built for large org compliance. With ${seats} seats, Team ($30/seat) covers the same AI capabilities.` }
        : null,
    },
    github_copilot: {
      enterprise: seats <= 5
        ? { planId: 'business', savings: (39 - 19) * seats, reason: `Copilot Enterprise ($39/seat) org-level policy controls aren't needed for ${seats} seats. Business ($19/seat) has the same coding AI.` }
        : null,
    },
    cursor: {
      business: seats === 1
        ? { planId: 'pro', savings: (40 - 20) * seats, reason: 'Cursor Business ($40/seat) adds team management for solo use. Pro ($20/seat) is identical for a single developer.' }
        : null,
    },
    windsurf: {
      teams: seats <= 2
        ? { planId: 'pro', savings: (35 - 15) * seats, reason: `Windsurf Teams ($35/seat) is overkill for ${seats} seat(s). Pro ($15/seat) has the same AI capabilities.` }
        : null,
    },
  };

  return downgrades[toolId]?.[planId] || null;
}

function getAlternative(toolId, planId, useCase, seats) {
  const alt = ALTERNATIVES[toolId]?.[useCase];
  if (!alt) return null;

  const currentTool = TOOLS[toolId];
  const currentPlan = currentTool.plans.find(p => p.id === planId);
  const altTool = TOOLS[alt.toolId];
  const altPlan = altTool?.plans.find(p => p.id === alt.planId);

  if (!currentPlan || !altPlan) return null;

  const currentCost = currentPlan.pricePerSeat * seats;
  const altCost = altPlan.pricePerSeat * seats;
  const savings = currentCost - altCost;

  // Only recommend if there's a meaningful saving OR a strong quality reason
  if (savings < 0 && !alt.reason.includes('outperforms')) return null;

  return {
    toolId: alt.toolId,
    toolName: altTool.name,
    planId: alt.planId,
    planName: altPlan.name,
    pricePerSeat: altPlan.pricePerSeat,
    monthlyCost: altCost,
    savings,
    reason: alt.reason,
  };
}

function getCredexNote(monthlyCost) {
  if (monthlyCost > 200) {
    return {
      show: true,
      message: `You're spending $${monthlyCost}/mo at retail. Credex sources discounted AI credits from companies that overforecast — teams like yours typically save 20–40% on this exact stack.`,
    };
  }
  return { show: false };
}

/**
 * Main audit function
 * @param {Array} entries - Array of { toolId, planId, seats, monthlySpend, useCase }
 * @param {string} primaryUseCase
 * @param {number} teamSize
 * @returns {Object} Full audit report
 */
export function runAudit(entries, primaryUseCase, teamSize) {
  const results = [];
  let totalCurrentSpend = 0;
  let totalSavings = 0;

  for (const entry of entries) {
    const { toolId, planId, seats, monthlySpend, useCase } = entry;
    const tool = TOOLS[toolId];
    if (!tool) continue;

    const plan = tool.plans.find(p => p.id === planId);
    if (!plan) continue;

    // Use actual spend if provided (API/variable cost tools), else calculate
    const isVariableCost = plan.variableCost;
    const calculatedCost = isVariableCost ? (monthlySpend || 0) : plan.pricePerSeat * seats;
    totalCurrentSpend += calculatedCost;

    const recommendations = [];
    let toolSavings = 0;

    // Check 1: Plan fit
    if (!isVariableCost) {
      const downgrade = checkPlanFit(toolId, planId, seats);
      if (downgrade) {
        const downgradePlan = tool.plans.find(p => p.id === downgrade.planId);
        recommendations.push({
          type: 'downgrade',
          title: `Downgrade to ${downgradePlan?.name}`,
          savings: downgrade.savings,
          reason: downgrade.reason,
          newPlan: downgradePlan,
        });
        toolSavings = Math.max(toolSavings, downgrade.savings);
      }
    }

    // Check 2: Alternative tool
    const effectiveUseCase = useCase || primaryUseCase;
    const alt = getAlternative(toolId, planId, effectiveUseCase, seats);
    if (alt && alt.savings > 0) {
      recommendations.push({
        type: 'alternative',
        title: `Switch to ${alt.toolName} ${alt.planName}`,
        savings: alt.savings,
        reason: alt.reason,
        alternative: alt,
      });
      toolSavings = Math.max(toolSavings, alt.savings);
    }

    // Check 3: API direct vs subscription
    if ((toolId === 'claude' || toolId === 'chatgpt') && seats <= 2 && calculatedCost > 50) {
      recommendations.push({
        type: 'api',
        title: 'Consider API direct access',
        savings: 0,
        reason: `With ${seats} seat(s) and moderate usage, API direct access may cost less. Track your actual token usage for 30 days to compare.`,
      });
    }

    // Check 4: Credex credits opportunity
    const credexNote = getCredexNote(calculatedCost);

    const status = recommendations.length === 0
      ? 'optimal'
      : toolSavings > 50 ? 'high' : 'medium';

    results.push({
      toolId,
      toolName: tool.name,
      toolIcon: tool.icon,
      planName: plan.name,
      seats,
      currentMonthlyCost: calculatedCost,
      recommendations,
      credexNote,
      status,
      toolSavings,
    });

    totalSavings += toolSavings;
  }

  const overallStatus =
    totalSavings > 500 ? 'high' :
    totalSavings > 100 ? 'medium' :
    totalSavings > 0 ? 'low' : 'optimal';

  return {
    results,
    totalCurrentSpend,
    totalSavings,
    totalAnnualSavings: totalSavings * 12,
    overallStatus,
    teamSize,
    primaryUseCase,
    generatedAt: new Date().toISOString(),
  };
}

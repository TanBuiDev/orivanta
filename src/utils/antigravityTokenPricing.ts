import type {
  ConversationModelSlice,
  ExactTokenTotals,
  ModelUsageSummary,
} from '../types/antigravityTokenUsage';

/** Standard API list prices in USD per 1,000,000 tokens. */
export interface AntigravityModelPricing {
  label: string;
  inputPerMillion: number;
  outputPerMillion: number;
  cacheReadPerMillion: number;
  cacheWritePerMillion: number;
}

export interface AntigravityCostBreakdown {
  totalUsd: number;
  pricedCount: number;
  unpricedCount: number;
  unpricedModels: string[];
}

interface PricingRule {
  match: (normalized: string) => boolean;
  pricing: AntigravityModelPricing;
}

const PRICING_RULES: PricingRule[] = [
  // Gemini 3 / 3.1
  {
    match: (s) => /gemini[\s._-]*3(?:\.\d+)?[\s._-]*flash/.test(s),
    pricing: {
      label: 'Gemini 3 Flash',
      inputPerMillion: 0.5,
      outputPerMillion: 3.0,
      cacheReadPerMillion: 0.05,
      cacheWritePerMillion: 0.5,
    },
  },
  {
    match: (s) => /gemini[\s._-]*3(?:\.\d+)?[\s._-]*pro/.test(s),
    pricing: {
      label: 'Gemini 3 Pro',
      inputPerMillion: 2.0,
      outputPerMillion: 12.0,
      cacheReadPerMillion: 0.2,
      cacheWritePerMillion: 2.0,
    },
  },
  // Gemini 2.5
  {
    match: (s) => /gemini[\s._-]*2\.5[\s._-]*flash[\s._-]*lite/.test(s),
    pricing: {
      label: 'Gemini 2.5 Flash Lite',
      inputPerMillion: 0.1,
      outputPerMillion: 0.4,
      cacheReadPerMillion: 0.01,
      cacheWritePerMillion: 0.1,
    },
  },
  {
    match: (s) => /gemini[\s._-]*2\.5[\s._-]*flash/.test(s),
    pricing: {
      label: 'Gemini 2.5 Flash',
      inputPerMillion: 0.3,
      outputPerMillion: 2.5,
      cacheReadPerMillion: 0.03,
      cacheWritePerMillion: 0.3,
    },
  },
  {
    match: (s) => /gemini[\s._-]*2\.5[\s._-]*pro/.test(s),
    pricing: {
      label: 'Gemini 2.5 Pro',
      inputPerMillion: 1.25,
      outputPerMillion: 10.0,
      cacheReadPerMillion: 0.125,
      cacheWritePerMillion: 1.25,
    },
  },
  // Gemini 2.0
  {
    match: (s) => /gemini[\s._-]*2\.0[\s._-]*flash/.test(s),
    pricing: {
      label: 'Gemini 2.0 Flash',
      inputPerMillion: 0.1,
      outputPerMillion: 0.4,
      cacheReadPerMillion: 0.025,
      cacheWritePerMillion: 0.1,
    },
  },
  // Claude Opus 4.5 / 4.6
  {
    match: (s) =>
      /claude.*opus[\s._-]*4[\s._-]*[56]/.test(s) ||
      /claude[\s._-]*4[\s._-]*[56][\s._-]*opus/.test(s),
    pricing: {
      label: 'Claude Opus 4.5/4.6',
      inputPerMillion: 5.0,
      outputPerMillion: 25.0,
      cacheReadPerMillion: 0.5,
      cacheWritePerMillion: 6.25,
    },
  },
  // Claude Opus 4 / 4.1
  {
    match: (s) => /claude.*opus/.test(s),
    pricing: {
      label: 'Claude Opus 4',
      inputPerMillion: 15.0,
      outputPerMillion: 75.0,
      cacheReadPerMillion: 1.5,
      cacheWritePerMillion: 18.75,
    },
  },
  // Claude Sonnet (3.5 / 3.7 / 4 / 4.5 / 4.6)
  {
    match: (s) => /claude.*sonnet/.test(s),
    pricing: {
      label: 'Claude Sonnet',
      inputPerMillion: 3.0,
      outputPerMillion: 15.0,
      cacheReadPerMillion: 0.3,
      cacheWritePerMillion: 3.75,
    },
  },
  // Claude Haiku 4.5
  {
    match: (s) =>
      /claude.*haiku[\s._-]*4[\s._-]*5/.test(s) ||
      /claude[\s._-]*4[\s._-]*5[\s._-]*haiku/.test(s),
    pricing: {
      label: 'Claude Haiku 4.5',
      inputPerMillion: 1.0,
      outputPerMillion: 5.0,
      cacheReadPerMillion: 0.1,
      cacheWritePerMillion: 1.25,
    },
  },
  // Claude Haiku 3.5 / generic Haiku
  {
    match: (s) => /claude.*haiku/.test(s),
    pricing: {
      label: 'Claude Haiku',
      inputPerMillion: 0.8,
      outputPerMillion: 4.0,
      cacheReadPerMillion: 0.08,
      cacheWritePerMillion: 1.0,
    },
  },
  // GPT-OSS 120B
  {
    match: (s) => /gpt[\s._-]*oss/.test(s),
    pricing: {
      label: 'GPT-OSS 120B',
      inputPerMillion: 0.15,
      outputPerMillion: 0.6,
      cacheReadPerMillion: 0.075,
      cacheWritePerMillion: 0.15,
    },
  },
  // OpenAI GPT / reasoning models
  {
    match: (s) => /gpt[\s._-]*5/.test(s),
    pricing: {
      label: 'GPT-5',
      inputPerMillion: 1.25,
      outputPerMillion: 10.0,
      cacheReadPerMillion: 0.125,
      cacheWritePerMillion: 1.25,
    },
  },
  {
    match: (s) => /gpt[\s._-]*4o[\s._-]*mini/.test(s),
    pricing: {
      label: 'GPT-4o mini',
      inputPerMillion: 0.15,
      outputPerMillion: 0.6,
      cacheReadPerMillion: 0.075,
      cacheWritePerMillion: 0.15,
    },
  },
  {
    match: (s) => /gpt[\s._-]*4o/.test(s),
    pricing: {
      label: 'GPT-4o',
      inputPerMillion: 2.5,
      outputPerMillion: 10.0,
      cacheReadPerMillion: 1.25,
      cacheWritePerMillion: 2.5,
    },
  },
  {
    match: (s) => /\bo4[\s._-]*mini\b/.test(s),
    pricing: {
      label: 'o4-mini',
      inputPerMillion: 1.1,
      outputPerMillion: 4.4,
      cacheReadPerMillion: 0.275,
      cacheWritePerMillion: 1.1,
    },
  },
  {
    match: (s) => /\bo3\b/.test(s),
    pricing: {
      label: 'o3',
      inputPerMillion: 2.0,
      outputPerMillion: 8.0,
      cacheReadPerMillion: 0.5,
      cacheWritePerMillion: 2.0,
    },
  },
];

export function resolveAntigravityModelPricing(
  modelId: string | null | undefined,
  modelDisplayName?: string | null,
): AntigravityModelPricing | null {
  const candidates = [modelId, modelDisplayName]
    .filter((value): value is string => Boolean(value && value.trim()))
    .map((value) => value.trim().toLowerCase());

  for (const candidate of candidates) {
    for (const rule of PRICING_RULES) {
      if (rule.match(candidate)) {
        return rule.pricing;
      }
    }
  }
  return null;
}

/**
 * Estimates USD cost for exact token totals of a single model.
 * Thinking tokens are billed at the output rate (matching Gemini & Anthropic API billing).
 */
export function estimateExactTokensCostUsd(
  exact: ExactTokenTotals,
  pricing: AntigravityModelPricing,
): number {
  const input = Math.max(0, exact.inputTokens) * pricing.inputPerMillion;
  const output =
    Math.max(0, exact.outputTokens + exact.thinkingTokens) *
    pricing.outputPerMillion;
  const cacheRead =
    Math.max(0, exact.cacheReadTokens) * pricing.cacheReadPerMillion;
  const cacheWrite =
    Math.max(0, exact.cacheWriteTokens) * pricing.cacheWritePerMillion;
  return (input + output + cacheRead + cacheWrite) / 1_000_000;
}

export function estimateModelRowCostUsd(row: {
  modelId: string;
  modelDisplayName?: string;
  exact: ExactTokenTotals;
}): { costUsd: number | null; pricing: AntigravityModelPricing | null } {
  const pricing = resolveAntigravityModelPricing(
    row.modelId,
    row.modelDisplayName,
  );
  if (!pricing) {
    return { costUsd: null, pricing: null };
  }
  return {
    costUsd: estimateExactTokensCostUsd(row.exact, pricing),
    pricing,
  };
}

export function estimateModelsTotalCostUsd(
  rows: ReadonlyArray<
    Pick<ModelUsageSummary | ConversationModelSlice, 'modelId' | 'modelDisplayName' | 'exact'>
  >,
): AntigravityCostBreakdown {
  let totalUsd = 0;
  let pricedCount = 0;
  let unpricedCount = 0;
  const unpricedModels: string[] = [];

  for (const row of rows) {
    const { costUsd } = estimateModelRowCostUsd(row);
    if (costUsd === null) {
      unpricedCount += 1;
      unpricedModels.push(row.modelDisplayName || row.modelId);
    } else {
      totalUsd += costUsd;
      pricedCount += 1;
    }
  }

  return {
    totalUsd,
    pricedCount,
    unpricedCount,
    unpricedModels,
  };
}

export function formatAntigravityUsdCost(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—';
  }
  if (value <= 0) return '$0.00';
  if (value < 0.0001) return '<$0.0001';
  if (value < 0.01) return `$${value.toFixed(4)}`;
  if (value < 1) return `$${value.toFixed(3)}`;
  return `$${value.toFixed(2)}`;
}

export function formatPricingTooltip(pricing: AntigravityModelPricing): string {
  return `${pricing.label}: $${pricing.inputPerMillion}/1M in · $${pricing.outputPerMillion}/1M out+think · $${pricing.cacheReadPerMillion}/1M cache read · $${pricing.cacheWritePerMillion}/1M cache write`;
}

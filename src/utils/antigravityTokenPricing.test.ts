import assert from 'node:assert/strict';
import test from 'node:test';
import {
  estimateExactTokensCostUsd,
  estimateModelRowCostUsd,
  estimateModelsTotalCostUsd,
  formatAntigravityUsdCost,
  resolveAntigravityModelPricing,
} from './antigravityTokenPricing.ts';

test('resolves Gemini 4 and Gemini 3.8 Flash official pricing (intro and post-intro)', () => {
  const introDate = Date.UTC(2026, 10, 29);
  const postDec1 = Date.UTC(2026, 11, 2);
  const postJan1 = Date.UTC(2027, 0, 2);

  const carbonIntro = resolveAntigravityModelPricing('gemini-4-carbon', 'Gemini 4 Carbon (High)', introDate);
  assert.ok(carbonIntro);
  assert.equal(carbonIntro.inputPerMillion, 2.0);
  assert.equal(carbonIntro.outputPerMillion, 10.0);
  assert.equal(carbonIntro.cacheReadPerMillion, 0.1);

  const carbonStd = resolveAntigravityModelPricing('gemini-4-carbon', 'Gemini 4 Carbon (High)', postDec1);
  assert.ok(carbonStd);
  assert.equal(carbonStd.inputPerMillion, 4.0);
  assert.equal(carbonStd.outputPerMillion, 20.0);

  const argon = resolveAntigravityModelPricing('gemini-4-argon', 'Gemini 4 Argon Trial', introDate);
  assert.ok(argon);
  assert.equal(argon.inputPerMillion, 2.0);

  const neon = resolveAntigravityModelPricing('gemini-4-neon', 'Gemini 4 Neon', introDate);
  assert.ok(neon);
  assert.equal(neon.inputPerMillion, 3.0);
  assert.equal(neon.outputPerMillion, 15.0);
  assert.equal(neon.cacheReadPerMillion, 0.15);

  const hydrogen = resolveAntigravityModelPricing('gemini-4-hydrogen', 'Gemini 4 Hydrogen Tiered (High)', introDate);
  assert.ok(hydrogen);
  assert.equal(hydrogen.inputPerMillion, 1.5);
  assert.equal(hydrogen.outputPerMillion, 7.5);
  assert.equal(hydrogen.cacheReadPerMillion, 0.075);

  const g38Intro = resolveAntigravityModelPricing('gemini-3.8-flash', 'Gemini 3.8 Flash (High)', introDate);
  assert.ok(g38Intro);
  assert.equal(g38Intro.inputPerMillion, 0.75);
  assert.equal(g38Intro.outputPerMillion, 3.75);
  assert.equal(g38Intro.cacheReadPerMillion, 0.075);

  const g38Std = resolveAntigravityModelPricing('gemini-3.8-flash', 'Gemini 3.8 Flash (High)', postJan1);
  assert.ok(g38Std);
  assert.equal(g38Std.inputPerMillion, 1.5);
  assert.equal(g38Std.outputPerMillion, 7.5);
});

test('resolves Gemini 3 Pro/Flash and Claude Sonnet/Opus pricing from id or displayName', () => {
  const g3Pro = resolveAntigravityModelPricing('MODEL_PLACEHOLDER_M7', 'Gemini 3.1 Pro (High)');
  assert.ok(g3Pro);
  assert.equal(g3Pro.inputPerMillion, 2.0);
  assert.equal(g3Pro.outputPerMillion, 12.0);

  const g3Flash = resolveAntigravityModelPricing('gemini-3-flash', 'Gemini 3 Flash');
  assert.ok(g3Flash);
  assert.equal(g3Flash.inputPerMillion, 0.5);
  assert.equal(g3Flash.outputPerMillion, 3.0);

  const sonnet = resolveAntigravityModelPricing('claude-sonnet-4-6-thinking', 'Claude Sonnet 4.6');
  assert.ok(sonnet);
  assert.equal(sonnet.inputPerMillion, 3.0);
  assert.equal(sonnet.outputPerMillion, 15.0);

  const opus46 = resolveAntigravityModelPricing('claude-opus-4-6-thinking', 'Claude Opus 4.6');
  assert.ok(opus46);
  assert.equal(opus46.inputPerMillion, 5.0);
  assert.equal(opus46.outputPerMillion, 25.0);
});

test('calculates exact token cost including thinking at output rate and cache buckets', () => {
  const pricing = resolveAntigravityModelPricing('claude-sonnet-4-6');
  assert.ok(pricing);
  const cost = estimateExactTokensCostUsd(
    {
      inputTokens: 1_000_000,
      outputTokens: 500_000,
      thinkingTokens: 500_000,
      cacheReadTokens: 2_000_000,
      cacheWriteTokens: 1_000_000,
      totalTokens: 5_000_000,
    },
    pricing,
  );
  // 3.00 + (1.0 * 15.00) + (2.0 * 0.30) + (1.0 * 3.75) = 22.35
  assert.ok(Math.abs(cost - 22.35) < 1e-9);
});

test('aggregates multiple models and tracks unpriced models cleanly', () => {
  const summary = estimateModelsTotalCostUsd([
    {
      modelId: 'gemini-3-pro',
      modelDisplayName: 'Gemini 3 Pro',
      exact: {
        inputTokens: 500_000,
        outputTokens: 250_000,
        thinkingTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        totalTokens: 750_000,
      },
    },
    {
      modelId: 'custom-unknown-model',
      modelDisplayName: 'Custom Model',
      exact: {
        inputTokens: 100_000,
        outputTokens: 50_000,
        thinkingTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        totalTokens: 150_000,
      },
    },
  ]);

  // 0.5 * 2.0 + 0.25 * 12.0 = 4.00
  assert.ok(Math.abs(summary.totalUsd - 4.0) < 1e-9);
  assert.equal(summary.pricedCount, 1);
  assert.equal(summary.unpricedCount, 1);
  assert.deepEqual(summary.unpricedModels, ['Custom Model']);

  const unpriced = estimateModelRowCostUsd({
    modelId: 'unknown',
    exact: {
      inputTokens: 10,
      outputTokens: 10,
      thinkingTokens: 0,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
      totalTokens: 20,
    },
  });
  assert.equal(unpriced.costUsd, null);
});

test('formats USD cost values cleanly', () => {
  assert.equal(formatAntigravityUsdCost(null), '—');
  assert.equal(formatAntigravityUsdCost(0), '$0.00');
  assert.equal(formatAntigravityUsdCost(0.00001), '<$0.0001');
  assert.equal(formatAntigravityUsdCost(0.0042), '$0.0042');
  assert.equal(formatAntigravityUsdCost(0.356), '$0.356');
  assert.equal(formatAntigravityUsdCost(12.345), '$12.35');
});

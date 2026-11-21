import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyAccountStatusTone,
  computeControlHorizonMetrics,
  createMeridianAccountRowFromPresentation,
  filterAndSortMeridianAccountRows,
  type MeridianAccountRow,
  type MeridianProviderSummary,
} from './accountExplorerModel';

test('classifyAccountStatusTone distinguishes danger, warning, ready, and unknown without faking 0%', () => {
  assert.equal(
    classifyAccountStatusTone({ isBanned: true, quotaItems: [{ key: 'a', label: 'A', percentage: 90, quotaClass: 'high', valueText: '90%' }] }),
    'danger',
  );
  assert.equal(
    classifyAccountStatusTone({ hasError: true, quotaItems: [] }),
    'danger',
  );
  assert.equal(
    classifyAccountStatusTone({ quotaItems: [] }),
    'unknown',
  );
  assert.equal(
    classifyAccountStatusTone({
      quotaItems: [{ key: 'a', label: 'A', percentage: 18, quotaClass: 'low', valueText: '18%' }],
      mode: 'remaining',
    }),
    'warning',
  );
  assert.equal(
    classifyAccountStatusTone({
      quotaItems: [{ key: 'a', label: 'A', percentage: 85, quotaClass: 'low', valueText: '85%' }],
      mode: 'used',
    }),
    'warning',
  );
  assert.equal(
    classifyAccountStatusTone({
      quotaItems: [{ key: 'a', label: 'A', percentage: 75, quotaClass: 'high', valueText: '75%' }],
      mode: 'remaining',
    }),
    'ready',
  );
});

test('filterAndSortMeridianAccountRows filters by query/status and sorts cleanly while keeping same-email providers separate', () => {
  const rowA = createMeridianAccountRowFromPresentation({
    presentation: {
      id: '1',
      displayName: 'shared@example.com',
      planLabel: 'Pro',
      planClass: 'pro',
      quotaItems: [{ key: 'main', label: '5h', percentage: 80, quotaClass: 'high', valueText: '80%' }],
    },
    platformId: 'codex',
    providerLabel: 'Codex',
    isCurrent: false,
    lastUsedAt: 100,
    tags: ['work'],
  });
  const rowB = createMeridianAccountRowFromPresentation({
    presentation: {
      id: '2',
      displayName: 'shared@example.com',
      planLabel: 'Ultra',
      planClass: 'ultra',
      quotaItems: [{ key: 'main', label: 'Main', percentage: 15, quotaClass: 'low', valueText: '15%' }],
    },
    platformId: 'antigravity',
    providerLabel: 'Antigravity',
    isCurrent: true,
    lastUsedAt: 200,
    tags: ['personal'],
  });
  const rowC = createMeridianAccountRowFromPresentation({
    presentation: {
      id: '3',
      displayName: 'unknown@example.com',
      planLabel: 'Free',
      planClass: 'free',
      quotaItems: [],
    },
    platformId: 'cursor',
    providerLabel: 'Cursor',
    isCurrent: false,
    lastUsedAt: null,
  });

  const rows: MeridianAccountRow[] = [rowA, rowB, rowC];
  assert.equal(rows.length, 3);
  assert.equal(rowC.primaryMetric, null);
  assert.equal(rowC.statusTone, 'unknown');

  const attentionOnly = filterAndSortMeridianAccountRows(rows, { filter: 'attention' });
  assert.deepEqual(attentionOnly.map((item) => item.id), ['2']);

  const searchByTag = filterAndSortMeridianAccountRows(rows, { query: 'work' });
  assert.deepEqual(searchByTag.map((item) => item.id), ['1']);

  const byQuota = filterAndSortMeridianAccountRows(rows, { sortBy: 'quota' });
  assert.deepEqual(byQuota.map((item) => item.id), ['1', '2', '3']);

  const byCurrent = filterAndSortMeridianAccountRows(rows, { sortBy: 'current' });
  assert.deepEqual(byCurrent.map((item) => item.id), ['2', '1', '3']);
});

test('computeControlHorizonMetrics aggregates real counts without averaging incompatible quotas', () => {
  const summaries: MeridianProviderSummary[] = [
    {
      platformId: 'codex',
      label: 'Codex',
      targetPage: 'codex',
      accountCount: 3,
      activeAccountName: 'a@example.com',
      activePrimaryText: '85%',
      needsAttentionCount: 1,
      statusTone: 'warning',
      disabled: false,
      rows: [],
    },
    {
      platformId: 'claude_manager',
      label: 'Claude',
      targetPage: 'claude',
      accountCount: 0,
      activeAccountName: null,
      activePrimaryText: null,
      needsAttentionCount: 0,
      statusTone: 'unknown',
      disabled: false,
      rows: [],
    },
    {
      platformId: 'grok',
      label: 'Grok CLI',
      targetPage: 'grok',
      accountCount: 2,
      activeAccountName: 'b@example.com',
      activePrimaryText: '100%',
      needsAttentionCount: 0,
      statusTone: 'ready',
      disabled: true,
      rows: [],
    },
  ];

  const metrics = computeControlHorizonMetrics(summaries);
  assert.deepEqual(metrics, {
    totalAccounts: 5,
    needsAttentionCount: 1,
    activeProvidersCount: 1,
    totalVisibleProviders: 3,
  });
});

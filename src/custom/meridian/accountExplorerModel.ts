import type { UnifiedAccountPresentation, UnifiedQuotaMetric } from '../../presentation/platformAccountPresentation';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';
import type { MeridianStatusTone } from './MeridianStatusPill';

export type MeridianQuotaMode = 'remaining' | 'used';
export type MeridianExplorerFilter = 'all' | 'active' | 'attention' | 'ready';
export type MeridianExplorerSort = 'current' | 'quota' | 'lastUsed' | 'name';

export interface MeridianPrimaryMetric {
  label: string;
  percentage: number;
  valueText: string;
  resetText: string;
  mode: MeridianQuotaMode;
}

export interface MeridianAccountRow {
  id: string;
  platformId: PlatformId;
  providerLabel: string;
  displayName: string;
  isCurrent: boolean;
  planLabel: string;
  primaryMetric: MeridianPrimaryMetric | null;
  quotaItems: UnifiedQuotaMetric[];
  cycleText?: string;
  sublineText?: string;
  statusTone: MeridianStatusTone;
  lastUsedAt: number | null;
  tags: string[];
}

export interface MeridianProviderSummary {
  platformId: PlatformId;
  label: string;
  targetPage: Page;
  accountCount: number;
  activeAccountName: string | null;
  activePrimaryText: string | null;
  needsAttentionCount: number;
  statusTone: MeridianStatusTone;
  disabled: boolean;
  rows: MeridianAccountRow[];
}

export interface ControlHorizonMetrics {
  totalAccounts: number;
  needsAttentionCount: number;
  activeProvidersCount: number;
  totalVisibleProviders: number;
}

export function classifyAccountStatusTone(options: {
  hasError?: boolean;
  isBanned?: boolean;
  quotaItems: readonly UnifiedQuotaMetric[];
  mode?: MeridianQuotaMode;
}): MeridianStatusTone {
  if (options.isBanned || options.hasError) {
    return 'danger';
  }
  if (options.quotaItems.length === 0) {
    return 'unknown';
  }
  const mode = options.mode ?? 'remaining';
  const percentages = options.quotaItems
    .map((item) => item.percentage)
    .filter((value) => Number.isFinite(value));
  if (percentages.length === 0) {
    return 'unknown';
  }

  if (mode === 'used') {
    const highestUsed = Math.max(...percentages);
    if (highestUsed >= 80) {
      return 'warning';
    }
    return 'ready';
  }

  const lowestRemaining = Math.min(...percentages);
  if (lowestRemaining <= 20) {
    return 'warning';
  }
  return 'ready';
}

export function createMeridianAccountRowFromPresentation(options: {
  presentation: UnifiedAccountPresentation;
  platformId: PlatformId;
  providerLabel: string;
  isCurrent: boolean;
  hasError?: boolean;
  isBanned?: boolean;
  lastUsedAt?: number | null;
  tags?: string[] | null;
  mode?: MeridianQuotaMode;
}): MeridianAccountRow {
  const { presentation } = options;
  const mode = options.mode ?? 'remaining';
  const firstMetric = presentation.quotaItems[0] ?? null;

  return {
    id: presentation.id,
    platformId: options.platformId,
    providerLabel: options.providerLabel,
    displayName: presentation.displayName || presentation.id,
    isCurrent: options.isCurrent,
    planLabel: presentation.planLabel || '—',
    primaryMetric: firstMetric
      ? {
          label: firstMetric.label,
          percentage: firstMetric.percentage,
          valueText: firstMetric.valueText,
          resetText: firstMetric.resetText || '—',
          mode,
        }
      : null,
    quotaItems: presentation.quotaItems,
    cycleText: presentation.cycleText,
    sublineText: presentation.sublineText,
    statusTone: classifyAccountStatusTone({
      hasError: options.hasError,
      isBanned: options.isBanned,
      quotaItems: presentation.quotaItems,
      mode,
    }),
    lastUsedAt:
      typeof options.lastUsedAt === 'number' && Number.isFinite(options.lastUsedAt) && options.lastUsedAt > 0
        ? options.lastUsedAt
        : null,
    tags: Array.isArray(options.tags) ? options.tags.filter((tag) => typeof tag === 'string' && tag.trim()) : [],
  };
}

export function filterAndSortMeridianAccountRows(
  rows: readonly MeridianAccountRow[],
  options: {
    query?: string;
    filter?: MeridianExplorerFilter;
    sortBy?: MeridianExplorerSort;
  } = {},
): MeridianAccountRow[] {
  const query = (options.query ?? '').trim().toLowerCase();
  const filter = options.filter ?? 'all';
  const sortBy = options.sortBy ?? 'current';

  const filtered = rows.filter((row) => {
    if (filter === 'active' && !row.isCurrent) {
      return false;
    }
    if (filter === 'attention' && row.statusTone !== 'warning' && row.statusTone !== 'danger') {
      return false;
    }
    if (filter === 'ready' && row.statusTone !== 'ready') {
      return false;
    }
    if (!query) {
      return true;
    }
    const haystack = [
      row.displayName,
      row.providerLabel,
      row.planLabel,
      row.sublineText ?? '',
      ...row.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'current') {
      if (a.isCurrent !== b.isCurrent) {
        return a.isCurrent ? -1 : 1;
      }
      return a.displayName.localeCompare(b.displayName);
    }
    if (sortBy === 'quota') {
      const aVal = a.primaryMetric
        ? a.primaryMetric.mode === 'used'
          ? 100 - a.primaryMetric.percentage
          : a.primaryMetric.percentage
        : -1;
      const bVal = b.primaryMetric
        ? b.primaryMetric.mode === 'used'
          ? 100 - b.primaryMetric.percentage
          : b.primaryMetric.percentage
        : -1;
      if (aVal !== bVal) {
        return bVal - aVal;
      }
      return a.displayName.localeCompare(b.displayName);
    }
    if (sortBy === 'lastUsed') {
      const aTime = a.lastUsedAt ?? -1;
      const bTime = b.lastUsedAt ?? -1;
      if (aTime !== bTime) {
        return bTime - aTime;
      }
      return a.displayName.localeCompare(b.displayName);
    }
    return a.displayName.localeCompare(b.displayName);
  });

  return sorted;
}

export function computeControlHorizonMetrics(
  summaries: readonly MeridianProviderSummary[],
): ControlHorizonMetrics {
  let totalAccounts = 0;
  let needsAttentionCount = 0;
  let activeProvidersCount = 0;

  for (const summary of summaries) {
    totalAccounts += summary.accountCount;
    needsAttentionCount += summary.needsAttentionCount;
    if (summary.accountCount > 0 && !summary.disabled) {
      activeProvidersCount += 1;
    }
  }

  return {
    totalAccounts,
    needsAttentionCount,
    activeProvidersCount,
    totalVisibleProviders: summaries.length,
  };
}

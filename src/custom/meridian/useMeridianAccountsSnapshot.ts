import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  buildAntigravityAccountPresentation,
  buildClaudeAccountPresentation,
  buildCodebuddyAccountPresentation,
  buildCodexAccountPresentation,
  buildCursorAccountPresentation,
  buildGitHubCopilotAccountPresentation,
  buildGrokAccountPresentation,
  buildKiroAccountPresentation,
  buildMiniMaxCodeAccountPresentation,
  buildQoderAccountPresentation,
  buildTraeAccountPresentation,
  buildWindsurfAccountPresentation,
  buildWorkbuddyAccountPresentation,
  buildZcodeAccountPresentation,
  buildZedAccountPresentation,
  isAccountNeedsReauth,
} from '../../presentation/platformAccountPresentation';
import { useAccountStore } from '../../stores/useAccountStore';
import { useClaudeAccountStore } from '../../stores/useClaudeAccountStore';
import { useCodebuddyAccountStore } from '../../stores/useCodebuddyAccountStore';
import { useCodebuddyCnAccountStore } from '../../stores/useCodebuddyCnAccountStore';
import { useCodexAccountStore } from '../../stores/useCodexAccountStore';
import { useCursorAccountStore } from '../../stores/useCursorAccountStore';
import { useGitHubCopilotAccountStore } from '../../stores/useGitHubCopilotAccountStore';
import { useGrokAccountStore } from '../../stores/useGrokAccountStore';
import { useKiroAccountStore } from '../../stores/useKiroAccountStore';
import { useMinimaxCodeAccountStore } from '../../stores/useMinimaxCodeAccountStore';
import { resolveEntryIdForPlatform, usePlatformLayoutStore } from '../../stores/usePlatformLayoutStore';
import { useQoderAccountStore } from '../../stores/useQoderAccountStore';
import { useRemoteConfigStore } from '../../stores/useRemoteConfigStore';
import { useTraeAccountStore } from '../../stores/useTraeAccountStore';
import { useWindsurfAccountStore } from '../../stores/useWindsurfAccountStore';
import { useWorkbuddyAccountStore } from '../../stores/useWorkbuddyAccountStore';
import { useWorkbuddyAiAccountStore } from '../../stores/useWorkbuddyAiAccountStore';
import { useZcodeAccountStore } from '../../stores/useZcodeAccountStore';
import { useZedAccountStore } from '../../stores/useZedAccountStore';
import { isKiroAccountBanned } from '../../types/kiro';
import { isCursorAccountBanned } from '../../types/cursor';
import { getTraeAccountPlatformId } from '../../types/trae';
import { isAccountPlatform, isMenuVisiblePlatform, PLATFORM_PAGE_MAP, type PlatformId } from '../../types/platform';
import { getPlatformLabel } from '../../utils/platformMeta';
import { isClaudeQuotaDisplayRemainingEnabled } from '../../utils/claudeQuotaDisplayPreference';
import {
  createMeridianAccountRowFromPresentation,
  type MeridianAccountRow,
  type MeridianProviderSummary,
} from './accountExplorerModel';
import type { MeridianStatusTone } from './MeridianStatusPill';

export function useMeridianAccountsSnapshot() {
  const { t } = useTranslation();

  const agAccounts = useAccountStore((s) => s.accounts);
  const agCurrent = useAccountStore((s) => s.currentAccount);
  const codexAccounts = useCodexAccountStore((s) => s.accounts);
  const codexCurrent = useCodexAccountStore((s) => s.currentAccount);
  const claudeAccounts = useClaudeAccountStore((s) => s.accounts);
  const claudeCurrentId = useClaudeAccountStore((s) => s.currentAccountId);
  const ghcpAccounts = useGitHubCopilotAccountStore((s) => s.accounts);
  const ghcpCurrentId = useGitHubCopilotAccountStore((s) => s.currentAccountId);
  const windsurfAccounts = useWindsurfAccountStore((s) => s.accounts);
  const windsurfCurrentId = useWindsurfAccountStore((s) => s.currentAccountId);
  const kiroAccounts = useKiroAccountStore((s) => s.accounts);
  const kiroCurrentId = useKiroAccountStore((s) => s.currentAccountId);
  const cursorAccounts = useCursorAccountStore((s) => s.accounts);
  const cursorCurrentId = useCursorAccountStore((s) => s.currentAccountId);
  const grokAccounts = useGrokAccountStore((s) => s.accounts);
  const grokCurrentId = useGrokAccountStore((s) => s.currentAccountId);
  const codebuddyAccounts = useCodebuddyAccountStore((s) => s.accounts);
  const codebuddyCurrentId = useCodebuddyAccountStore((s) => s.currentAccountId);
  const codebuddyCnAccounts = useCodebuddyCnAccountStore((s) => s.accounts);
  const codebuddyCnCurrentId = useCodebuddyCnAccountStore((s) => s.currentAccountId);
  const qoderAccounts = useQoderAccountStore((s) => s.accounts);
  const qoderCurrentId = useQoderAccountStore((s) => s.currentAccountId);
  const zcodeAccounts = useZcodeAccountStore((s) => s.accounts);
  const zcodeCurrentId = useZcodeAccountStore((s) => s.currentAccountId);
  const traeAccounts = useTraeAccountStore((s) => s.accounts);
  const traeCurrentId = useTraeAccountStore((s) => s.currentAccountId);
  const workbuddyAccounts = useWorkbuddyAccountStore((s) => s.accounts);
  const workbuddyCurrentId = useWorkbuddyAccountStore((s) => s.currentAccountId);
  const workbuddyAiAccounts = useWorkbuddyAiAccountStore((s) => s.accounts);
  const workbuddyAiCurrentId = useWorkbuddyAiAccountStore((s) => s.currentAccountId);
  const minimaxAccounts = useMinimaxCodeAccountStore((s) => s.accounts);
  const minimaxCurrentId = useMinimaxCodeAccountStore((s) => s.currentAccountId);
  const zedAccounts = useZedAccountStore((s) => s.accounts);
  const zedCurrentId = useZedAccountStore((s) => s.currentAccountId);

  const orderedPlatformIds = usePlatformLayoutStore((s) => s.orderedPlatformIds);
  const disabledPlatformIds = usePlatformLayoutStore((s) => s.disabledPlatformIds);
  const hiddenEntryIds = usePlatformLayoutStore((s) => s.hiddenEntryIds);
  const platformGroups = usePlatformLayoutStore((s) => s.platformGroups);
  const remoteHiddenPlatformIds = useRemoteConfigStore((s) => s.hiddenPlatformIds);

  const rowsByPlatform = useMemo<Partial<Record<PlatformId, MeridianAccountRow[]>>>(() => {
    const label = (id: PlatformId) => getPlatformLabel(id, t);
    const claudeMode = isClaudeQuotaDisplayRemainingEnabled() ? 'remaining' : 'used';

    const traeGroups: Record<'trae' | 'trae_solo' | 'trae_cn' | 'trae_solo_cn', typeof traeAccounts> = {
      trae: [],
      trae_solo: [],
      trae_cn: [],
      trae_solo_cn: [],
    };
    for (const acc of traeAccounts) {
      const pid = getTraeAccountPlatformId(acc);
      traeGroups[pid].push(acc);
    }

    return {
      antigravity: agAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildAntigravityAccountPresentation(acc, [], t),
          platformId: 'antigravity',
          providerLabel: label('antigravity'),
          isCurrent: agCurrent?.id === acc.id,
          hasError: Boolean(acc.disabled) || isAccountNeedsReauth(acc),
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      codex: codexAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildCodexAccountPresentation(acc, t),
          platformId: 'codex',
          providerLabel: label('codex'),
          isCurrent: codexCurrent?.id === acc.id,
          hasError: Boolean(acc.quota_error?.message),
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      claude_manager: claudeAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildClaudeAccountPresentation(acc, t),
          platformId: 'claude_manager',
          providerLabel: label('claude_manager'),
          isCurrent: claudeCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: claudeMode,
        }),
      ),
      'github-copilot': ghcpAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildGitHubCopilotAccountPresentation(acc, t),
          platformId: 'github-copilot',
          providerLabel: label('github-copilot'),
          isCurrent: ghcpCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      windsurf: windsurfAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildWindsurfAccountPresentation(acc, t),
          platformId: 'windsurf',
          providerLabel: label('windsurf'),
          isCurrent: windsurfCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      kiro: kiroAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildKiroAccountPresentation(acc, t),
          platformId: 'kiro',
          providerLabel: label('kiro'),
          isCurrent: kiroCurrentId === acc.id,
          isBanned: isKiroAccountBanned(acc),
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      cursor: cursorAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildCursorAccountPresentation(acc, t),
          platformId: 'cursor',
          providerLabel: label('cursor'),
          isCurrent: cursorCurrentId === acc.id,
          isBanned: isCursorAccountBanned(acc),
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'used',
        }),
      ),
      grok: grokAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildGrokAccountPresentation(acc, t),
          platformId: 'grok',
          providerLabel: label('grok'),
          isCurrent: grokCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      codebuddy: codebuddyAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildCodebuddyAccountPresentation(acc, t),
          platformId: 'codebuddy',
          providerLabel: label('codebuddy'),
          isCurrent: codebuddyCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      codebuddy_cn: codebuddyCnAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildCodebuddyAccountPresentation(acc, t),
          platformId: 'codebuddy_cn',
          providerLabel: label('codebuddy_cn'),
          isCurrent: codebuddyCnCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      qoder: qoderAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildQoderAccountPresentation(acc, t),
          platformId: 'qoder',
          providerLabel: label('qoder'),
          isCurrent: qoderCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      zcode: zcodeAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildZcodeAccountPresentation(acc, t),
          platformId: 'zcode',
          providerLabel: label('zcode'),
          isCurrent: zcodeCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      trae: traeGroups.trae.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildTraeAccountPresentation(acc, t),
          platformId: 'trae',
          providerLabel: label('trae'),
          isCurrent: traeCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'used',
        }),
      ),
      trae_solo: traeGroups.trae_solo.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildTraeAccountPresentation(acc, t),
          platformId: 'trae_solo',
          providerLabel: label('trae_solo'),
          isCurrent: traeCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'used',
        }),
      ),
      trae_cn: traeGroups.trae_cn.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildTraeAccountPresentation(acc, t),
          platformId: 'trae_cn',
          providerLabel: label('trae_cn'),
          isCurrent: traeCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'used',
        }),
      ),
      trae_solo_cn: traeGroups.trae_solo_cn.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildTraeAccountPresentation(acc, t),
          platformId: 'trae_solo_cn',
          providerLabel: label('trae_solo_cn'),
          isCurrent: traeCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'used',
        }),
      ),
      workbuddy: workbuddyAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildWorkbuddyAccountPresentation(acc, t),
          platformId: 'workbuddy',
          providerLabel: label('workbuddy'),
          isCurrent: workbuddyCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      workbuddy_ai: workbuddyAiAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildWorkbuddyAccountPresentation(acc, t, false, true),
          platformId: 'workbuddy_ai',
          providerLabel: label('workbuddy_ai'),
          isCurrent: workbuddyAiCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      minimaxcode: minimaxAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildMiniMaxCodeAccountPresentation(acc, t),
          platformId: 'minimaxcode',
          providerLabel: label('minimaxcode'),
          isCurrent: minimaxCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'remaining',
        }),
      ),
      zed: zedAccounts.map((acc) =>
        createMeridianAccountRowFromPresentation({
          presentation: buildZedAccountPresentation(acc, t),
          platformId: 'zed',
          providerLabel: label('zed'),
          isCurrent: zedCurrentId === acc.id,
          lastUsedAt: acc.last_used,
          tags: acc.tags,
          mode: 'used',
        }),
      ),
    };
  }, [
    agAccounts,
    agCurrent,
    claudeAccounts,
    claudeCurrentId,
    codebuddyAccounts,
    codebuddyCnAccounts,
    codebuddyCnCurrentId,
    codebuddyCurrentId,
    codexAccounts,
    codexCurrent,
    cursorAccounts,
    cursorCurrentId,
    ghcpAccounts,
    ghcpCurrentId,
    grokAccounts,
    grokCurrentId,
    kiroAccounts,
    kiroCurrentId,
    minimaxAccounts,
    minimaxCurrentId,
    qoderAccounts,
    qoderCurrentId,
    t,
    traeAccounts,
    traeCurrentId,
    windsurfAccounts,
    windsurfCurrentId,
    workbuddyAccounts,
    workbuddyAiAccounts,
    workbuddyAiCurrentId,
    workbuddyCurrentId,
    zcodeAccounts,
    zcodeCurrentId,
    zedAccounts,
    zedCurrentId,
  ]);

  const enabledProviderSummaries = useMemo<MeridianProviderSummary[]>(() => {
    const disabledSet = new Set(disabledPlatformIds);
    const remoteHiddenSet = new Set(remoteHiddenPlatformIds);
    const result: MeridianProviderSummary[] = [];

    for (const platformId of orderedPlatformIds) {
      if (!isMenuVisiblePlatform(platformId) || !isAccountPlatform(platformId) || remoteHiddenSet.has(platformId)) {
        continue;
      }
      if (disabledSet.has(platformId)) {
        continue;
      }
      const rows = rowsByPlatform[platformId] ?? [];
      const activeRow = rows.find((row) => row.isCurrent) ?? rows[0] ?? null;
      const needsAttentionCount = rows.filter(
        (row) => row.statusTone === 'warning' || row.statusTone === 'danger',
      ).length;
      let statusTone: MeridianStatusTone = 'unknown';
      if (rows.some((row) => row.statusTone === 'danger')) {
        statusTone = 'danger';
      } else if (needsAttentionCount > 0) {
        statusTone = 'warning';
      } else if (rows.some((row) => row.statusTone === 'ready')) {
        statusTone = 'ready';
      }

      result.push({
        platformId,
        label: getPlatformLabel(platformId, t),
        targetPage: PLATFORM_PAGE_MAP[platformId],
        accountCount: rows.length,
        activeAccountName: activeRow?.displayName ?? null,
        activePrimaryText: activeRow?.primaryMetric?.valueText ?? null,
        needsAttentionCount,
        statusTone,
        disabled: false,
        rows,
      });
    }
    return result;
  }, [disabledPlatformIds, orderedPlatformIds, remoteHiddenPlatformIds, rowsByPlatform, t]);

  const providerSummaries = useMemo<MeridianProviderSummary[]>(() => {
    const hiddenEntrySet = new Set(hiddenEntryIds);
    return enabledProviderSummaries.filter((summary) => {
      const entryId = resolveEntryIdForPlatform(summary.platformId, platformGroups);
      return !hiddenEntrySet.has(entryId);
    });
  }, [enabledProviderSummaries, hiddenEntryIds, platformGroups]);

  const allAttentionRows = useMemo(
    () =>
      providerSummaries.flatMap((summary) =>
        summary.rows.filter((row) => row.statusTone === 'warning' || row.statusTone === 'danger'),
      ),
    [providerSummaries],
  );

  const refreshPlatform = useCallback(async (platformId: PlatformId) => {
    switch (platformId) {
      case 'antigravity':
      case 'antigravity_ide':
        await useAccountStore.getState().refreshAllQuotas('manual');
        return;
      case 'codex':
        await useCodexAccountStore.getState().refreshAllQuotas();
        return;
      case 'claude_manager':
        await useClaudeAccountStore.getState().refreshAllTokens();
        return;
      case 'github-copilot':
        await useGitHubCopilotAccountStore.getState().refreshAllTokens();
        return;
      case 'windsurf':
        await useWindsurfAccountStore.getState().refreshAllTokens();
        return;
      case 'kiro':
        await useKiroAccountStore.getState().refreshAllTokens();
        return;
      case 'cursor':
        await useCursorAccountStore.getState().refreshAllTokens();
        return;
      case 'grok':
        await useGrokAccountStore.getState().refreshAllTokens();
        return;
      case 'codebuddy':
        await useCodebuddyAccountStore.getState().refreshAllTokens();
        return;
      case 'codebuddy_cn':
        await useCodebuddyCnAccountStore.getState().refreshAllTokens();
        return;
      case 'qoder':
        await useQoderAccountStore.getState().refreshAllTokens();
        return;
      case 'zcode':
        await useZcodeAccountStore.getState().refreshAllTokens();
        return;
      case 'trae':
      case 'trae_solo':
      case 'trae_cn':
      case 'trae_solo_cn':
        await useTraeAccountStore.getState().refreshAllTokens();
        return;
      case 'workbuddy':
        await useWorkbuddyAccountStore.getState().refreshAllTokens();
        return;
      case 'workbuddy_ai':
        await useWorkbuddyAiAccountStore.getState().refreshAllTokens();
        return;
      case 'minimaxcode':
        await useMinimaxCodeAccountStore.getState().refreshAllTokens();
        return;
      case 'zed':
        await useZedAccountStore.getState().refreshAllTokens();
        return;
      default:
        return;
    }
  }, []);

  return {
    rowsByPlatform,
    providerSummaries,
    enabledProviderSummaries,
    allAttentionRows,
    refreshPlatform,
  };
}

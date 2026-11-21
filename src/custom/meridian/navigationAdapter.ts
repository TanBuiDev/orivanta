import {
  isAccountPlatform,
  isMenuVisiblePlatform,
  PLATFORM_PAGE_MAP,
  type PlatformId,
} from '../../types/platform';
import type { Page } from '../../types/navigation';
import {
  parseGroupEntryId,
  parsePlatformEntryId,
  resolveEntryDefaultPlatformId,
  resolveGroupChildName,
  type PlatformLayoutEntryId,
  type PlatformLayoutGroup,
} from '../../stores/usePlatformLayoutStore';
import { meridianKey } from './meridianI18n';

export type MeridianWorkspaceId = 'overview' | 'accounts' | 'usage' | 'tools' | 'settings';

export interface MeridianWorkspaceSpec {
  id: MeridianWorkspaceId;
  labelKey: string;
  subtitleKey: string;
}

export const MERIDIAN_WORKSPACES: readonly MeridianWorkspaceSpec[] = [
  {
    id: 'overview',
    labelKey: meridianKey('nav.overview'),
    subtitleKey: meridianKey('context.overviewSubtitle'),
  },
  {
    id: 'accounts',
    labelKey: meridianKey('nav.accounts'),
    subtitleKey: meridianKey('context.accountsSubtitle'),
  },
  {
    id: 'usage',
    labelKey: meridianKey('nav.usage'),
    subtitleKey: meridianKey('context.usageSubtitle'),
  },
  {
    id: 'tools',
    labelKey: meridianKey('nav.tools'),
    subtitleKey: meridianKey('context.toolsSubtitle'),
  },
  {
    id: 'settings',
    labelKey: meridianKey('nav.settings'),
    subtitleKey: meridianKey('context.settingsSubtitle'),
  },
] as const;

export interface MeridianProviderChildItem {
  platformId: PlatformId;
  label: string;
  page: Page;
  disabled: boolean;
}

export interface MeridianProviderEntry {
  id: PlatformLayoutEntryId;
  label: string;
  targetPlatformId: PlatformId;
  targetPage: Page;
  platformIds: PlatformId[];
  group: PlatformLayoutGroup | null;
  children: MeridianProviderChildItem[];
  hidden: boolean;
  disabled: boolean;
}

export interface MeridianProviderEntriesResult {
  allEntries: MeridianProviderEntry[];
  primaryEntries: MeridianProviderEntry[];
  overflowEntries: MeridianProviderEntry[];
}

export interface MeridianSubRouteSpec {
  id: string;
  page: Page;
  labelKey: string;
}

const PAGE_TO_PLATFORM_MAP: Partial<Record<Page, PlatformId>> = {
  overview: 'antigravity',
  accounts: 'antigravity',
  'antigravity-usage': 'antigravity',
  instances: 'antigravity',
  wakeup: 'antigravity',
  verification: 'antigravity',
  codex: 'codex',
  'codex-instances': 'codex',
  'codex-api-service': 'codex_api_service',
  claude: 'claude_manager',
  'claude-cli': 'claude_manager',
  zed: 'zed',
  'github-copilot': 'github-copilot',
  windsurf: 'windsurf',
  kiro: 'kiro',
  cursor: 'cursor',
  grok: 'grok',
  codebuddy: 'codebuddy',
  'codebuddy-cn': 'codebuddy_cn',
  qoder: 'qoder',
  zcode: 'zcode',
  trae: 'trae',
  'trae-solo': 'trae_solo',
  'trae-cn': 'trae_cn',
  'trae-solo-cn': 'trae_solo_cn',
  workbuddy: 'workbuddy',
  workbuddy_ai: 'workbuddy_ai',
  minimaxcode: 'minimaxcode',
};

const TOOLS_PAGES = new Set<Page>([
  '2fa',
  'wakeup',
  'verification',
  'api-relay',
  'codex-api-service',
  'manual',
]);

export function normalizeMeridianPage(page: Page): Page {
  if (page === 'accounts') {
    return 'overview';
  }
  if (page === 'codex-instances') {
    return 'codex';
  }
  return page;
}

export function resolveWorkspaceForPage(page: Page): MeridianWorkspaceId {
  const normalized = normalizeMeridianPage(page);
  if (normalized === 'dashboard') {
    return 'overview';
  }
  if (normalized === 'antigravity-usage') {
    return 'usage';
  }
  if (TOOLS_PAGES.has(normalized)) {
    return 'tools';
  }
  if (normalized === 'settings') {
    return 'settings';
  }
  return 'accounts';
}

export function resolvePlatformForPage(page: Page): PlatformId | null {
  return PAGE_TO_PLATFORM_MAP[page] ?? null;
}

export interface BuildProviderEntriesOptions {
  orderedEntryIds: PlatformLayoutEntryId[];
  hiddenEntryIds: PlatformLayoutEntryId[];
  disabledPlatformIds: PlatformId[];
  platformGroups: PlatformLayoutGroup[];
  remoteHiddenPlatformIds: PlatformId[];
  getPlatformLabel: (platformId: PlatformId) => string;
  maxPrimaryCount?: number;
}

export function buildMeridianProviderEntries({
  orderedEntryIds,
  hiddenEntryIds,
  disabledPlatformIds,
  platformGroups,
  remoteHiddenPlatformIds,
  getPlatformLabel,
  maxPrimaryCount = 6,
}: BuildProviderEntriesOptions): MeridianProviderEntriesResult {
  const hiddenSet = new Set<PlatformLayoutEntryId>(hiddenEntryIds);
  const disabledSet = new Set<PlatformId>(disabledPlatformIds);
  const remoteHiddenSet = new Set<PlatformId>(remoteHiddenPlatformIds);

  const isAvailableAccountPlatform = (platformId: PlatformId): boolean =>
    isMenuVisiblePlatform(platformId) &&
    isAccountPlatform(platformId) &&
    !remoteHiddenSet.has(platformId);

  const allEntries: MeridianProviderEntry[] = [];

  for (const entryId of orderedEntryIds) {
    const singlePlatformId = parsePlatformEntryId(entryId);
    if (singlePlatformId) {
      if (!isAvailableAccountPlatform(singlePlatformId)) {
        continue;
      }
      allEntries.push({
        id: entryId,
        label: getPlatformLabel(singlePlatformId),
        targetPlatformId: singlePlatformId,
        targetPage: PLATFORM_PAGE_MAP[singlePlatformId],
        platformIds: [singlePlatformId],
        group: null,
        children: [
          {
            platformId: singlePlatformId,
            label: getPlatformLabel(singlePlatformId),
            page: PLATFORM_PAGE_MAP[singlePlatformId],
            disabled: disabledSet.has(singlePlatformId),
          },
        ],
        hidden: hiddenSet.has(entryId),
        disabled: disabledSet.has(singlePlatformId),
      });
      continue;
    }

    const groupId = parseGroupEntryId(entryId);
    if (!groupId) {
      continue;
    }
    const group = platformGroups.find((item) => item.id === groupId);
    if (!group) {
      continue;
    }
    const visiblePlatformIds = group.platformIds.filter(isAvailableAccountPlatform);
    if (visiblePlatformIds.length === 0) {
      continue;
    }
    const defaultId = resolveEntryDefaultPlatformId(entryId, platformGroups);
    const targetPlatformId =
      defaultId && visiblePlatformIds.includes(defaultId) ? defaultId : visiblePlatformIds[0];

    const children: MeridianProviderChildItem[] = visiblePlatformIds.map((platformId) => ({
      platformId,
      label: resolveGroupChildName(group, platformId, getPlatformLabel(platformId)),
      page: PLATFORM_PAGE_MAP[platformId],
      disabled: disabledSet.has(platformId),
    }));

    allEntries.push({
      id: entryId,
      label: group.name,
      targetPlatformId,
      targetPage: PLATFORM_PAGE_MAP[targetPlatformId],
      platformIds: visiblePlatformIds,
      group,
      children,
      hidden: hiddenSet.has(entryId),
      disabled: visiblePlatformIds.every((id) => disabledSet.has(id)),
    });
  }

  const visibleEntries = allEntries.filter((entry) => !entry.hidden);
  const hiddenEntries = allEntries.filter((entry) => entry.hidden);
  const primaryEntries = visibleEntries.slice(0, Math.max(1, maxPrimaryCount));
  const overflowEntries = [...visibleEntries.slice(Math.max(1, maxPrimaryCount)), ...hiddenEntries];

  return {
    allEntries,
    primaryEntries,
    overflowEntries,
  };
}

export interface ResolveTargetPageOptions {
  lastPageByWorkspace?: Partial<Record<MeridianWorkspaceId, Page>>;
  providerEntries?: MeridianProviderEntry[];
}

export function resolveTargetPageForWorkspace(
  workspace: MeridianWorkspaceId,
  options: ResolveTargetPageOptions = {},
): Page {
  const last = options.lastPageByWorkspace?.[workspace];
  if (last && resolveWorkspaceForPage(last) === workspace) {
    return normalizeMeridianPage(last);
  }

  switch (workspace) {
    case 'overview':
      return 'dashboard';
    case 'accounts': {
      const firstEnabled = options.providerEntries?.find((entry) => !entry.hidden && !entry.disabled);
      const firstVisible = options.providerEntries?.find((entry) => !entry.hidden);
      return firstEnabled?.targetPage ?? firstVisible?.targetPage ?? 'overview';
    }
    case 'usage':
      return 'antigravity-usage';
    case 'tools':
      return '2fa';
    case 'settings':
      return 'settings';
  }
}

export function resolveSubRoutesForPage(
  page: Page,
  sponsorEntryVisible: boolean,
): MeridianSubRouteSpec[] {
  const normalized = normalizeMeridianPage(page);
  const workspace = resolveWorkspaceForPage(normalized);

  if (workspace === 'usage') {
    return [
      { id: 'usage-antigravity', page: 'antigravity-usage', labelKey: meridianKey('subNav.antigravityUsage') },
      { id: 'usage-codex-api', page: 'codex-api-service', labelKey: meridianKey('subNav.codexApiService') },
      { id: 'usage-ag-accounts', page: 'overview', labelKey: meridianKey('subNav.antigravityAccounts') },
      { id: 'usage-codex-accounts', page: 'codex', labelKey: meridianKey('subNav.codexAccounts') },
    ];
  }

  if (workspace === 'tools') {
    const routes: MeridianSubRouteSpec[] = [
      { id: 'tools-2fa', page: '2fa', labelKey: meridianKey('tools.twoFactor') },
      { id: 'tools-codex-api', page: 'codex-api-service', labelKey: meridianKey('tools.codexApiService') },
      { id: 'tools-wakeup', page: 'wakeup', labelKey: meridianKey('tools.wakeup') },
      { id: 'tools-verification', page: 'verification', labelKey: meridianKey('tools.verification') },
      { id: 'tools-instances', page: 'instances', labelKey: meridianKey('tools.instances') },
    ];
    if (sponsorEntryVisible) {
      routes.push({ id: 'tools-api-relay', page: 'api-relay', labelKey: meridianKey('tools.apiRelay') });
    }
    routes.push({ id: 'tools-manual', page: 'manual', labelKey: meridianKey('tools.manual') });
    return routes;
  }

  if (workspace === 'accounts') {
    const platformId = resolvePlatformForPage(normalized);
    if (platformId === 'antigravity') {
      return [
        { id: 'ag-overview', page: 'overview', labelKey: meridianKey('subNav.antigravityAccounts') },
        { id: 'ag-usage', page: 'antigravity-usage', labelKey: meridianKey('subNav.antigravityUsage') },
        { id: 'ag-instances', page: 'instances', labelKey: meridianKey('subNav.antigravityInstances') },
        { id: 'ag-wakeup', page: 'wakeup', labelKey: meridianKey('subNav.antigravityWakeup') },
        { id: 'ag-verification', page: 'verification', labelKey: meridianKey('subNav.antigravityVerification') },
      ];
    }
    if (platformId === 'codex') {
      return [
        { id: 'codex-accounts', page: 'codex', labelKey: meridianKey('subNav.codexAccounts') },
        { id: 'codex-api', page: 'codex-api-service', labelKey: meridianKey('subNav.codexApiService') },
      ];
    }
    if (platformId === 'claude_manager') {
      return [
        { id: 'claude-desktop', page: 'claude', labelKey: meridianKey('subNav.claudeDesktop') },
        { id: 'claude-cli', page: 'claude-cli', labelKey: meridianKey('subNav.claudeCli') },
      ];
    }
  }

  return [];
}

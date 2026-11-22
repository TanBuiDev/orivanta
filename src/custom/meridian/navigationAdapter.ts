import {
  isAccountPlatform,
  isMenuVisiblePlatform,
  PLATFORM_PAGE_MAP,
  type PlatformId,
} from '../../types/platform';
import type { Page } from '../../types/navigation';
import {
  makePlatformEntryId,
  parseGroupEntryId,
  parsePlatformEntryId,
  resolveEntryDefaultPlatformId,
  resolveGroupChildName,
  type PlatformLayoutEntryId,
  type PlatformLayoutGroup,
} from '../../stores/usePlatformLayoutStore';

export type MeridianWorkspaceId = 'overview' | 'accounts' | 'usage' | 'tools' | 'settings';

export interface MeridianWorkspaceSpec {
  id: MeridianWorkspaceId;
  labelKey: string;
  subtitleKey: string;
}

export const MERIDIAN_WORKSPACES: readonly MeridianWorkspaceSpec[] = [
  {
    id: 'overview',
    labelKey: 'dashboard.summary.label',
    subtitleKey: 'dashboard.summary.desc',
  },
  {
    id: 'accounts',
    labelKey: 'codex.proxy.workspace.accounts',
    subtitleKey: 'dashboard.panels.emptyDesc',
  },
  {
    id: 'usage',
    labelKey: 'common.shared.quota.usage',
    subtitleKey: 'antigravityTokenUsage.tab',
  },
  {
    id: 'tools',
    labelKey: 'codex.requestDiagnostics.toolsBytes',
    subtitleKey: 'codex.apiService.navTitle',
  },
  {
    id: 'settings',
    labelKey: 'nav.settings',
    subtitleKey: 'settings.title',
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
  sidebarEntryIds?: PlatformLayoutEntryId[];
  disabledPlatformIds: PlatformId[];
  platformGroups: PlatformLayoutGroup[];
  remoteHiddenPlatformIds: PlatformId[];
  getPlatformLabel: (platformId: PlatformId) => string;
  maxPrimaryCount?: number;
}

export function buildMeridianProviderEntries({
  orderedEntryIds,
  hiddenEntryIds,
  sidebarEntryIds,
  disabledPlatformIds,
  platformGroups,
  remoteHiddenPlatformIds,
  getPlatformLabel,
  maxPrimaryCount = 6,
}: BuildProviderEntriesOptions): MeridianProviderEntriesResult {
  const hiddenSet = new Set<PlatformLayoutEntryId>(hiddenEntryIds);
  const hasSidebarFilter = Array.isArray(sidebarEntryIds);
  const sidebarSet = new Set<PlatformLayoutEntryId>(sidebarEntryIds ?? []);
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
    const enabledPlatformIds = visiblePlatformIds.filter((id) => !disabledSet.has(id));
    const activeChildPlatformIds =
      enabledPlatformIds.length > 0 ? enabledPlatformIds : visiblePlatformIds;
    const defaultId = resolveEntryDefaultPlatformId(entryId, platformGroups);
    const targetPlatformId =
      defaultId && activeChildPlatformIds.includes(defaultId)
        ? defaultId
        : activeChildPlatformIds[0];

    const children: MeridianProviderChildItem[] = activeChildPlatformIds.map((platformId) => ({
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
      platformIds: activeChildPlatformIds,
      group,
      children,
      hidden: hiddenSet.has(entryId),
      disabled: enabledPlatformIds.length === 0,
    });
  }

  let primaryCandidateEntries: MeridianProviderEntry[];
  if (hasSidebarFilter) {
    primaryCandidateEntries = [];
    for (const entry of allEntries) {
      if (entry.disabled) {
        continue;
      }
      if (sidebarSet.has(entry.id)) {
        primaryCandidateEntries.push(entry);
      }
      if (entry.group && !sidebarSet.has(entry.id)) {
        for (const platformId of entry.platformIds) {
          if (disabledSet.has(platformId)) {
            continue;
          }
          const childEntryId = makePlatformEntryId(platformId);
          if (!sidebarSet.has(childEntryId)) {
            continue;
          }
          const childLabel = resolveGroupChildName(
            entry.group,
            platformId,
            getPlatformLabel(platformId),
          );
          primaryCandidateEntries.push({
            id: childEntryId,
            label: childLabel,
            targetPlatformId: platformId,
            targetPage: PLATFORM_PAGE_MAP[platformId],
            platformIds: [platformId],
            group: null,
            children: [
              {
                platformId,
                label: childLabel,
                page: PLATFORM_PAGE_MAP[platformId],
                disabled: false,
              },
            ],
            hidden: entry.hidden,
            disabled: false,
          });
        }
      }
    }
  } else {
    primaryCandidateEntries = allEntries.filter((entry) => !entry.hidden && !entry.disabled);
  }

  const primaryEntries = primaryCandidateEntries.slice(0, Math.max(1, maxPrimaryCount));
  const primaryIdSet = new Set(primaryEntries.map((entry) => entry.id));
  const overflowEntries = allEntries.filter(
    (entry) => !entry.disabled && !primaryIdSet.has(entry.id),
  );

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
    const normalizedLast = normalizeMeridianPage(last);
    if (workspace === 'accounts' && options.providerEntries?.length) {
      const lastPlatformId = resolvePlatformForPage(normalizedLast);
      const matchingEntry = lastPlatformId
        ? options.providerEntries.find((entry) => entry.platformIds.includes(lastPlatformId))
        : undefined;
      if (!matchingEntry || !matchingEntry.disabled) {
        return normalizedLast;
      }
    } else {
      return normalizedLast;
    }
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
  disabledPlatformIds: readonly PlatformId[] = [],
): MeridianSubRouteSpec[] {
  const normalized = normalizeMeridianPage(page);
  const workspace = resolveWorkspaceForPage(normalized);
  const disabledSet = new Set<PlatformId>(disabledPlatformIds);
  const agEnabled = !disabledSet.has('antigravity');
  const codexApiEnabled = !disabledSet.has('codex') && !disabledSet.has('codex_api_service');

  if (workspace === 'usage') {
    const routes: MeridianSubRouteSpec[] = [];
    if (agEnabled) {
      routes.push({
        id: 'usage-antigravity',
        page: 'antigravity-usage',
        labelKey: 'antigravityTokenUsage.tab',
      });
    }
    if (codexApiEnabled) {
      routes.push({
        id: 'usage-codex-api',
        page: 'codex-api-service',
        labelKey: 'codex.apiService.navTitle',
      });
    }
    if (agEnabled) {
      routes.push({
        id: 'usage-ag-accounts',
        page: 'overview',
        labelKey: 'overview.title',
      });
    }
    if (!disabledSet.has('codex')) {
      routes.push({
        id: 'usage-codex-accounts',
        page: 'codex',
        labelKey: 'dashboard.sections.codex',
      });
    }
    return routes;
  }

  if (workspace === 'tools') {
    const routes: MeridianSubRouteSpec[] = [
      { id: 'tools-2fa', page: '2fa', labelKey: 'nav.2faManager' },
    ];
    if (codexApiEnabled) {
      routes.push({
        id: 'tools-codex-api',
        page: 'codex-api-service',
        labelKey: 'codex.apiService.navTitle',
      });
    }
    if (agEnabled) {
      routes.push(
        { id: 'tools-wakeup', page: 'wakeup', labelKey: 'wakeup.title' },
        { id: 'tools-verification', page: 'verification', labelKey: 'wakeup.verification.title' },
        { id: 'tools-instances', page: 'instances', labelKey: 'instances.title' },
      );
    }
    if (sponsorEntryVisible) {
      routes.push({ id: 'tools-api-relay', page: 'api-relay', labelKey: 'nav.apiRelay' });
    }
    routes.push({ id: 'tools-manual', page: 'manual', labelKey: 'nav.manual' });
    return routes;
  }

  if (workspace === 'accounts') {
    const platformId = resolvePlatformForPage(normalized);
    if (platformId === 'antigravity') {
      return [
        { id: 'ag-overview', page: 'overview', labelKey: 'overview.title' },
        { id: 'ag-usage', page: 'antigravity-usage', labelKey: 'antigravityTokenUsage.tab' },
        { id: 'ag-instances', page: 'instances', labelKey: 'instances.title' },
        { id: 'ag-wakeup', page: 'wakeup', labelKey: 'wakeup.title' },
        { id: 'ag-verification', page: 'verification', labelKey: 'wakeup.verification.title' },
      ];
    }
    if (platformId === 'codex') {
      return [
        { id: 'codex-accounts', page: 'codex', labelKey: 'dashboard.sections.codex' },
        { id: 'codex-api', page: 'codex-api-service', labelKey: 'codex.apiService.navTitle' },
      ];
    }
    if (platformId === 'claude_manager') {
      return [
        { id: 'claude-desktop', page: 'claude', labelKey: 'claude.subPlatform.desktop' },
        { id: 'claude-cli', page: 'claude-cli', labelKey: 'claude.subPlatform.cli' },
      ];
    }
  }

  return [];
}

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_PLATFORM_IDS,
  isAccountPlatform,
  isMenuVisiblePlatform,
  PLATFORM_PAGE_MAP,
  type PlatformId,
} from '../../types/platform';
import {
  MAIN_WINDOW_NAVIGABLE_PAGES,
  type Page,
} from '../../types/navigation';
import {
  makeGroupEntryId,
  makePlatformEntryId,
  type PlatformLayoutGroup,
} from '../../stores/usePlatformLayoutStore';
import {
  buildMeridianProviderEntries,
  MERIDIAN_WORKSPACES,
  normalizeMeridianPage,
  resolvePlatformForPage,
  resolveSubRoutesForPage,
  resolveTargetPageForWorkspace,
  resolveWorkspaceForPage,
} from './navigationAdapter';

const ALL_PAGES: readonly Page[] = [
  'dashboard',
  'manual',
  'api-relay',
  'overview',
  'antigravity-usage',
  'codex',
  'claude',
  'claude-cli',
  'codex-api-service',
  'zed',
  'github-copilot',
  'windsurf',
  'kiro',
  'cursor',
  'grok',
  'codebuddy',
  'codebuddy-cn',
  'qoder',
  'zcode',
  'trae',
  'trae-solo',
  'trae-cn',
  'trae-solo-cn',
  'workbuddy',
  'workbuddy_ai',
  'minimaxcode',
  'codex-instances',
  'instances',
  'accounts',
  'wakeup',
  'verification',
  '2fa',
  'settings',
];

const WORKSPACE_IDS = new Set(MERIDIAN_WORKSPACES.map((item) => item.id));

test('every Page maps to a valid Meridian workspace and normalizes cleanly', () => {
  for (const page of ALL_PAGES) {
    const workspace = resolveWorkspaceForPage(page);
    assert.ok(WORKSPACE_IDS.has(workspace), `unexpected workspace for ${page}: ${workspace}`);
    const normalized = normalizeMeridianPage(page);
    assert.ok(ALL_PAGES.includes(normalized), `invalid normalized page for ${page}: ${normalized}`);
    assert.notEqual(normalized, 'accounts');
    assert.notEqual(normalized, 'codex-instances');
  }

  for (const page of MAIN_WINDOW_NAVIGABLE_PAGES) {
    const workspace = resolveWorkspaceForPage(page);
    assert.ok(WORKSPACE_IDS.has(workspace), `tray navigable page ${page} missing workspace`);
  }
});

test('every PlatformId resolves to a valid Page and workspace', () => {
  for (const platformId of ALL_PLATFORM_IDS) {
    const targetPage = PLATFORM_PAGE_MAP[platformId];
    assert.ok(ALL_PAGES.includes(targetPage), `missing page for platform ${platformId}`);
    const workspace = resolveWorkspaceForPage(targetPage);
    if (isAccountPlatform(platformId)) {
      assert.equal(workspace, 'accounts', `account platform ${platformId} should map to accounts`);
    } else {
      assert.equal(workspace, 'tools', `service platform ${platformId} should map to tools`);
    }
  }
});

test('buildMeridianProviderEntries respects groups, hidden, disabled, and remote hidden platforms', () => {
  const codexGroup: PlatformLayoutGroup = {
    id: 'codex-suite',
    name: 'Codex',
    platformIds: ['codex', 'codex_api_service'],
    defaultPlatformId: 'codex',
    iconKind: 'platform',
    iconPlatformId: 'codex',
  };

  const orderedEntryIds = [
    makeGroupEntryId('codex-suite'),
    ...ALL_PLATFORM_IDS
      .filter((id) => id !== 'codex' && id !== 'codex_api_service')
      .map((id) => makePlatformEntryId(id)),
  ];

  const hiddenEntryIds = [makePlatformEntryId('zed')];
  const disabledPlatformIds: PlatformId[] = ['grok'];
  const remoteHiddenPlatformIds: PlatformId[] = ['qoder'];

  const result = buildMeridianProviderEntries({
    orderedEntryIds,
    hiddenEntryIds,
    disabledPlatformIds,
    platformGroups: [codexGroup],
    remoteHiddenPlatformIds,
    getPlatformLabel: (id) => id,
    maxPrimaryCount: 4,
  });

  // Hidden menu platforms (antigravity_ide), accountless (codex_api_service), and remoteHidden (qoder) are excluded.
  for (const entry of result.allEntries) {
    assert.ok(!entry.platformIds.includes('antigravity_ide'));
    assert.ok(!entry.platformIds.includes('codex_api_service'));
    assert.ok(!entry.platformIds.includes('qoder'));
  }

  // Visible non-hidden entries fill primary up to maxPrimaryCount.
  assert.equal(result.primaryEntries.length, 4);
  assert.equal(result.primaryEntries[0].id, makeGroupEntryId('codex-suite'));

  // Hidden entry (zed) is moved into overflowEntries, never primaryEntries.
  assert.ok(!result.primaryEntries.some((entry) => entry.targetPlatformId === 'zed'));
  const zedOverflow = result.overflowEntries.find((entry) => entry.targetPlatformId === 'zed');
  assert.ok(zedOverflow);
  assert.equal(zedOverflow.hidden, true);

  // Disabled platform keeps its entry in allEntries, and is excluded from primaryEntries and overflowEntries.
  const grokEntry = result.allEntries.find((entry) => entry.targetPlatformId === 'grok');
  assert.ok(grokEntry);
  assert.equal(grokEntry.disabled, true);
  assert.ok(!result.primaryEntries.some((entry) => entry.targetPlatformId === 'grok'));
  assert.ok(!result.overflowEntries.some((entry) => entry.targetPlatformId === 'grok'));

  // Every visible menu account platform is reachable.
  const reachablePlatforms = new Set(result.allEntries.flatMap((entry) => entry.platformIds));
  for (const platformId of ALL_PLATFORM_IDS) {
    if (isMenuVisiblePlatform(platformId) && isAccountPlatform(platformId) && platformId !== 'qoder') {
      assert.ok(reachablePlatforms.has(platformId), `platform ${platformId} should be reachable`);
    }
  }
});

test('buildMeridianProviderEntries respects sidebarEntryIds and excludes disabled entries from primaryEntries', () => {
  const orderedEntryIds = [
    makePlatformEntryId('claude_manager'),
    makePlatformEntryId('codex'),
    makePlatformEntryId('antigravity'),
  ];

  const result = buildMeridianProviderEntries({
    orderedEntryIds,
    hiddenEntryIds: [makePlatformEntryId('claude_manager'), makePlatformEntryId('codex')],
    sidebarEntryIds: [makePlatformEntryId('claude_manager'), makePlatformEntryId('antigravity')],
    disabledPlatformIds: ['claude_manager', 'codex'],
    platformGroups: [],
    remoteHiddenPlatformIds: [],
    getPlatformLabel: (id) => id,
  });

  assert.deepEqual(
    result.primaryEntries.map((entry) => entry.targetPlatformId),
    ['antigravity'],
  );
  assert.equal(result.overflowEntries.length, 0);

  assert.equal(
    resolveTargetPageForWorkspace('accounts', {
      lastPageByWorkspace: { accounts: 'codex' },
      providerEntries: result.allEntries,
    }),
    'overview',
  );
});

test('buildMeridianProviderEntries promotes individually pinned group children and filters disabled sub-routes', () => {
  const customGroup: PlatformLayoutGroup = {
    id: 'my-suite',
    name: 'My Suite',
    platformIds: ['zed', 'cursor'],
    defaultPlatformId: 'zed',
    iconKind: 'platform',
    iconPlatformId: 'zed',
  };
  const result = buildMeridianProviderEntries({
    orderedEntryIds: [makeGroupEntryId('my-suite'), makePlatformEntryId('antigravity')],
    hiddenEntryIds: [],
    sidebarEntryIds: [makePlatformEntryId('cursor'), makePlatformEntryId('antigravity')],
    disabledPlatformIds: [],
    platformGroups: [customGroup],
    remoteHiddenPlatformIds: [],
    getPlatformLabel: (id) => id,
  });

  assert.deepEqual(
    result.primaryEntries.map((entry) => entry.targetPlatformId),
    ['cursor', 'antigravity'],
  );

  const toolsWithoutAgOrCodex = resolveSubRoutesForPage('2fa', false, ['antigravity', 'codex']);
  assert.ok(!toolsWithoutAgOrCodex.some((item) => item.page === 'wakeup'));
  assert.ok(!toolsWithoutAgOrCodex.some((item) => item.page === 'codex-api-service'));
  assert.ok(toolsWithoutAgOrCodex.some((item) => item.page === '2fa'));
});

test('resolveTargetPageForWorkspace prefers last visited page in that workspace or defaults cleanly', () => {
  assert.equal(resolveTargetPageForWorkspace('overview'), 'dashboard');
  assert.equal(resolveWorkspaceForPage('antigravity-usage'), 'overview');
  assert.equal(resolveTargetPageForWorkspace('tools'), '2fa');
  assert.equal(resolveTargetPageForWorkspace('settings'), 'settings');
  assert.equal(
    resolveTargetPageForWorkspace('accounts', {
      lastPageByWorkspace: { accounts: 'cursor' },
    }),
    'cursor',
  );
  assert.equal(
    resolveTargetPageForWorkspace('accounts', {
      lastPageByWorkspace: { accounts: 'accounts' },
    }),
    'overview',
  );
});

test('resolvePlatformForPage and resolveSubRoutesForPage expose contextual sub-routes', () => {
  assert.equal(resolvePlatformForPage('claude-cli'), 'claude_manager');
  assert.equal(resolvePlatformForPage('codex-instances'), 'codex');
  assert.equal(resolvePlatformForPage('dashboard'), null);

  const agRoutes = resolveSubRoutesForPage('overview', false);
  assert.equal(agRoutes.length, 0);

  const claudeRoutes = resolveSubRoutesForPage('claude', false);
  assert.ok(claudeRoutes.some((item) => item.page === 'claude'));
  assert.ok(claudeRoutes.some((item) => item.page === 'claude-cli'));

  const toolsRoutes = resolveSubRoutesForPage('instances', false);
  assert.ok(toolsRoutes.some((item) => item.page === 'instances'));
  assert.ok(toolsRoutes.some((item) => item.page === '2fa'));

  const toolsNoSponsor = resolveSubRoutesForPage('2fa', false);
  assert.ok(!toolsNoSponsor.some((item) => item.page === 'api-relay'));

  const toolsWithSponsor = resolveSubRoutesForPage('2fa', true);
  assert.ok(toolsWithSponsor.some((item) => item.page === 'api-relay'));
});

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BootReadyMarker } from '../../components/BootReadyMarker';
import { usePlatformLayoutStore } from '../../stores/usePlatformLayoutStore';
import { useRemoteConfigStore } from '../../stores/useRemoteConfigStore';
import type { Page } from '../../types/navigation';
import { PLATFORM_PAGE_MAP } from '../../types/platform';
import { getPlatformLabel } from '../../utils/platformMeta';
import type { MeridianAccountRow } from './accountExplorerModel';
import { MeridianAccountExplorer } from './MeridianAccountExplorer';
import { MeridianAccountInspector } from './MeridianAccountInspector';
import { MeridianCommandPalette } from './MeridianCommandPalette';
import { MeridianContextBar } from './MeridianContextBar';
import { MeridianControlHorizon } from './MeridianControlHorizon';
import { MeridianSectionIndex } from './MeridianSectionIndex';
import { MeridianTopHub } from './MeridianTopHub';
import { MeridianUsageStudio } from './MeridianUsageStudio';
import { MeridianUtilityDesk } from './MeridianUtilityDesk';
import {
  buildMeridianProviderEntries,
  normalizeMeridianPage,
  resolvePlatformForPage,
  resolveSubRoutesForPage,
  resolveTargetPageForWorkspace,
  resolveWorkspaceForPage,
  type MeridianWorkspaceId,
} from './navigationAdapter';
import { useMeridianAccountsSnapshot } from './useMeridianAccountsSnapshot';
import type { MeridianResolvedTheme } from './useMeridianUIState';
import './styles/tokens.css';
import './styles/shell.css';
import './styles/components.css';
import './styles/pages.css';

interface MeridianShellProps {
  page: Page;
  setPage: (page: Page) => void;
  inspectorOpen: boolean;
  setInspectorOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  resolvedTheme: MeridianResolvedTheme;
  onToggleTheme: () => void;
  currentLanguage: string;
  onSelectLanguage: (language: 'vi' | 'en') => void;
  lastPageByWorkspace: Partial<Record<MeridianWorkspaceId, Page>>;
  onSwitchToLegacyShell: () => void;
  onOpenPlatformLayout: () => void;
  onOpenLogViewer: () => void;
  onRefreshActiveView: () => void;
  easterEggClickCount: number;
  onEasterEggTriggerClick: () => void;
  hasBreakoutSession: boolean;
  updateActionState: 'hidden' | 'available' | 'downloading' | 'installing' | 'ready';
  updateProgress: number;
  onUpdateActionClick: () => void;
  updateRemindersEnabled: boolean;
  sponsorEntryVisible: boolean;
  children: ReactNode;
}

export function MeridianShell({
  page,
  setPage,
  inspectorOpen,
  setInspectorOpen,
  commandPaletteOpen,
  setCommandPaletteOpen,
  resolvedTheme,
  onToggleTheme,
  currentLanguage,
  onSelectLanguage,
  lastPageByWorkspace,
  onSwitchToLegacyShell,
  onOpenPlatformLayout,
  onOpenLogViewer,
  onRefreshActiveView,
  easterEggClickCount,
  onEasterEggTriggerClick,
  hasBreakoutSession,
  updateActionState,
  updateProgress,
  onUpdateActionClick,
  updateRemindersEnabled,
  sponsorEntryVisible,
  children,
}: MeridianShellProps) {
  const { t } = useTranslation();
  const {
    orderedEntryIds,
    hiddenEntryIds,
    sidebarEntryIds,
    disabledPlatformIds,
    platformGroups,
  } = usePlatformLayoutStore();
  const remoteHiddenPlatformIds = useRemoteConfigStore((state) => state.hiddenPlatformIds);

  const {
    rowsByPlatform,
    providerSummaries,
    enabledProviderSummaries,
    allAttentionRows,
    refreshPlatform,
  } = useMeridianAccountsSnapshot();

  const [selectedAccount, setSelectedAccount] = useState<MeridianAccountRow | null>(null);

  const normalizedPage = normalizeMeridianPage(page);
  const activeWorkspace = resolveWorkspaceForPage(normalizedPage);
  const activePlatformId = resolvePlatformForPage(normalizedPage);

  // When switching providers, clear stale selection if the account does not belong to the new provider.
  useEffect(() => {
    if (selectedAccount && activePlatformId && selectedAccount.platformId !== activePlatformId) {
      setSelectedAccount(null);
      setInspectorOpen(false);
    }
  }, [activePlatformId, selectedAccount, setInspectorOpen]);

  const { allEntries, primaryEntries, overflowEntries } = useMemo(
    () =>
      buildMeridianProviderEntries({
        orderedEntryIds,
        hiddenEntryIds,
        sidebarEntryIds,
        disabledPlatformIds,
        platformGroups,
        remoteHiddenPlatformIds,
        getPlatformLabel: (platformId) => getPlatformLabel(platformId, t),
      }),
    [
      orderedEntryIds,
      hiddenEntryIds,
      sidebarEntryIds,
      disabledPlatformIds,
      platformGroups,
      remoteHiddenPlatformIds,
      t,
    ],
  );

  const subRoutes = useMemo(
    () => resolveSubRoutesForPage(normalizedPage, sponsorEntryVisible, disabledPlatformIds),
    [disabledPlatformIds, normalizedPage, sponsorEntryVisible],
  );

  useEffect(() => {
    if (activeWorkspace !== 'accounts' || !activePlatformId) {
      return;
    }
    if (!disabledPlatformIds.includes(activePlatformId)) {
      return;
    }
    const firstEnabled =
      primaryEntries.find((entry) => !entry.disabled) ??
      allEntries.find((entry) => !entry.disabled);
    if (firstEnabled && firstEnabled.targetPage !== normalizedPage) {
      setPage(firstEnabled.targetPage);
    }
  }, [activePlatformId, activeWorkspace, allEntries, disabledPlatformIds, normalizedPage, primaryEntries, setPage]);

  const handleSelectWorkspace = useCallback(
    (workspace: MeridianWorkspaceId) => {
      const targetPage = resolveTargetPageForWorkspace(workspace, {
        lastPageByWorkspace,
        providerEntries: allEntries,
      });
      setPage(targetPage);
    },
    [allEntries, lastPageByWorkspace, setPage],
  );

  const handleInspectAccount = useCallback(
    (row: MeridianAccountRow) => {
      const targetPage = PLATFORM_PAGE_MAP[row.platformId];
      if (targetPage && normalizedPage !== targetPage) {
        setPage(targetPage);
      }
      setSelectedAccount(row);
      setInspectorOpen(true);
    },
    [normalizedPage, setInspectorOpen, setPage],
  );

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      const hasMainModifier = event.ctrlKey || event.metaKey;
      if (!hasMainModifier || event.altKey || event.shiftKey) {
        return;
      }
      if (event.key.toLowerCase() !== 'k' || event.repeat) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      setCommandPaletteOpen((prev) => !prev);
    };

    window.addEventListener('keydown', handleGlobalKeyDown, true);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown, true);
  }, [setCommandPaletteOpen]);

  const activeProviderRows = activePlatformId ? rowsByPlatform[activePlatformId] ?? [] : [];
  const activeProviderLabel = activePlatformId ? getPlatformLabel(activePlatformId, t) : '';
  const selectedRowKey = selectedAccount
    ? `${selectedAccount.platformId}:${selectedAccount.id}`
    : null;

  const isAccountExplorerPage =
    activeWorkspace === 'accounts' &&
    activePlatformId !== null &&
    normalizedPage !== 'instances';

  const renderWorkspaceContent = () => {
    if (activeWorkspace === 'overview') {
      return (
        <MeridianControlHorizon
          providerSummaries={providerSummaries}
          attentionRows={allAttentionRows}
          onNavigate={setPage}
          onInspectAccount={handleInspectAccount}
          onOpenPlatformLayout={onOpenPlatformLayout}
          onOpenLogViewer={onOpenLogViewer}
          onRefreshActiveView={onRefreshActiveView}
        >
          {children}
        </MeridianControlHorizon>
      );
    }

    if (isAccountExplorerPage && activePlatformId) {
      return (
        <MeridianAccountExplorer
          providerLabel={activeProviderLabel}
          rows={activeProviderRows}
          selectedRowKey={selectedRowKey}
          onSelectAccount={handleInspectAccount}
          onRefreshProvider={() => refreshPlatform(activePlatformId)}
        >
          {children}
        </MeridianAccountExplorer>
      );
    }

    if (activeWorkspace === 'usage') {
      return (
        <MeridianUsageStudio providerSummaries={enabledProviderSummaries} onNavigate={setPage}>
          {children}
        </MeridianUsageStudio>
      );
    }

    if (activeWorkspace === 'tools') {
      return (
        <MeridianUtilityDesk
          activePage={normalizedPage}
          sponsorEntryVisible={sponsorEntryVisible}
          disabledPlatformIds={disabledPlatformIds}
          onNavigate={setPage}
          onOpenLogViewer={onOpenLogViewer}
        >
          {children}
        </MeridianUtilityDesk>
      );
    }

    if (activeWorkspace === 'settings') {
      return <MeridianSectionIndex>{children}</MeridianSectionIndex>;
    }

    return children;
  };

  return (
    <div className="orivanta-meridian" data-theme={resolvedTheme}>
      <BootReadyMarker />
      <MeridianTopHub
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={handleSelectWorkspace}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        currentLanguage={currentLanguage}
        onSelectLanguage={onSelectLanguage}
        resolvedTheme={resolvedTheme}
        onToggleTheme={onToggleTheme}
        onOpenLogViewer={onOpenLogViewer}
        onSwitchToLegacyShell={onSwitchToLegacyShell}
        easterEggClickCount={easterEggClickCount}
        onEasterEggTriggerClick={onEasterEggTriggerClick}
        hasBreakoutSession={hasBreakoutSession}
        updateActionState={updateActionState}
        updateProgress={updateProgress}
        onUpdateActionClick={onUpdateActionClick}
        updateRemindersEnabled={updateRemindersEnabled}
      />

      <MeridianContextBar
        activeWorkspace={activeWorkspace}
        activePage={normalizedPage}
        activePlatformId={activePlatformId}
        primaryEntries={primaryEntries}
        overflowEntries={overflowEntries}
        subRoutes={subRoutes}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((prev) => !prev)}
        onSelectPage={setPage}
        onOpenPlatformLayout={onOpenPlatformLayout}
        onRefreshActiveView={onRefreshActiveView}
      />

      <div className={`meridian-body${inspectorOpen ? ' has-inspector' : ''}`}>
        <div className="main-wrapper meridian-main-wrapper">
          {renderWorkspaceContent()}
        </div>

        <MeridianAccountInspector
          open={inspectorOpen}
          onClose={() => setInspectorOpen(false)}
          activeWorkspace={activeWorkspace}
          activePage={normalizedPage}
          activePlatformId={activePlatformId}
          selectedAccount={selectedAccount}
          onClearSelectedAccount={() => setSelectedAccount(null)}
          subRoutes={subRoutes}
          onSelectPage={setPage}
          onRefreshActiveView={onRefreshActiveView}
          onOpenPlatformLayout={onOpenPlatformLayout}
          onOpenLogViewer={onOpenLogViewer}
        />
      </div>

      <MeridianCommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        providerEntries={allEntries}
        disabledPlatformIds={disabledPlatformIds}
        sponsorEntryVisible={sponsorEntryVisible}
        resolvedTheme={resolvedTheme}
        currentLanguage={currentLanguage}
        onSelectWorkspace={handleSelectWorkspace}
        onSelectPage={setPage}
        onRefreshActiveView={onRefreshActiveView}
        onToggleTheme={onToggleTheme}
        onSelectLanguage={onSelectLanguage}
        onOpenPlatformLayout={onOpenPlatformLayout}
        onOpenLogViewer={onOpenLogViewer}
      />
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ActionToast, type ActionToastMessage } from '../../components/ActionToast';
import { BootReadyMarker } from '../../components/BootReadyMarker';
import { useAccountStore } from '../../stores/useAccountStore';
import { usePlatformLayoutStore } from '../../stores/usePlatformLayoutStore';
import { useRemoteConfigStore } from '../../stores/useRemoteConfigStore';
import type { Page } from '../../types/navigation';
import { PLATFORM_PAGE_MAP } from '../../types/platform';
import { getPlatformLabel } from '../../utils/platformMeta';
import type { MeridianAccountRow } from './accountExplorerModel';
import { MeridianCommandPalette } from './MeridianCommandPalette';
import { MeridianContextBar } from './MeridianContextBar';
import { MeridianControlHorizon } from './MeridianControlHorizon';
import { MeridianSectionIndex } from './MeridianSectionIndex';
import { MeridianTopHub } from './MeridianTopHub';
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
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  resolvedTheme: MeridianResolvedTheme;
  onToggleTheme: () => void;
  currentLanguage: string;
  onSelectLanguage: (language: 'vi' | 'en') => void;
  lastPageByWorkspace: Partial<Record<MeridianWorkspaceId, Page>>;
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
  commandPaletteOpen,
  setCommandPaletteOpen,
  resolvedTheme,
  onToggleTheme,
  currentLanguage,
  onSelectLanguage,
  lastPageByWorkspace,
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
    providerSummaries,
    allAttentionRows,
  } = useMeridianAccountsSnapshot();

  const [toastMessage, setToastMessage] = useState<ActionToastMessage | null>(null);

  const normalizedPage = normalizeMeridianPage(page);
  const activeWorkspace = resolveWorkspaceForPage(normalizedPage);
  const activePlatformId = resolvePlatformForPage(normalizedPage);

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
    },
    [normalizedPage, setPage],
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

  const isAccountExplorerPage =
    activeWorkspace === 'accounts' &&
    activePlatformId !== null &&
    normalizedPage !== 'instances';

  const handleQuickSwitchAccount = useCallback(
    async (row: MeridianAccountRow) => {
      if (row.platformId === 'antigravity') {
        try {
          await useAccountStore.getState().switchAccount(row.id);
          setToastMessage({
            text: t('accounts.switchSuccess', { email: row.displayName }),
            tone: 'success',
          });
        } catch (err) {
          setToastMessage({
            text: t('accounts.switchFailed', { error: String(err) }),
            tone: 'error',
          });
        }
        return;
      }
      const targetPage = PLATFORM_PAGE_MAP[row.platformId];
      if (targetPage) {
        setPage(targetPage);
      }
    },
    [setPage, t],
  );

  const renderWorkspaceContent = () => {
    if (activeWorkspace === 'overview') {
      const agEnabled = !disabledPlatformIds.includes('antigravity');
      return (
        <div className="meridian-overview-shell">
          {agEnabled ? (
            <div className="meridian-overview-switcher-row">
              <div className="meridian-view-segmented" role="tablist" aria-label={t('dashboard.summary.label')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={normalizedPage === 'dashboard'}
                  className={`meridian-seg-btn${normalizedPage === 'dashboard' ? ' is-active' : ''}`}
                  onClick={() => setPage('dashboard')}
                >
                  {t('meridian.overview.tabHealth', 'Quota & Health')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={normalizedPage === 'antigravity-usage'}
                  className={`meridian-seg-btn${normalizedPage === 'antigravity-usage' ? ' is-active' : ''}`}
                  onClick={() => setPage('antigravity-usage')}
                >
                  {t('meridian.overview.tabTokens', 'Token Analytics')}
                </button>
              </div>
            </div>
          ) : null}

          {normalizedPage === 'antigravity-usage' ? (
            <div className="meridian-legacy-embed">{children}</div>
          ) : (
            <MeridianControlHorizon
              providerSummaries={providerSummaries}
              attentionRows={allAttentionRows}
              onNavigate={setPage}
              onInspectAccount={handleInspectAccount}
              onSwitchAccount={handleQuickSwitchAccount}
              onOpenPlatformLayout={onOpenPlatformLayout}
              onOpenLogViewer={onOpenLogViewer}
              onRefreshActiveView={onRefreshActiveView}
            >
              {children}
            </MeridianControlHorizon>
          )}
        </div>
      );
    }

    if (isAccountExplorerPage && activePlatformId) {
      return <div className="meridian-legacy-embed">{children}</div>;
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
      <ActionToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
        durationMs={toastMessage?.tone === 'error' ? 4000 : 1800}
      />
      <MeridianTopHub
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={handleSelectWorkspace}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        currentLanguage={currentLanguage}
        onSelectLanguage={onSelectLanguage}
        resolvedTheme={resolvedTheme}
        onToggleTheme={onToggleTheme}
        onOpenLogViewer={onOpenLogViewer}
        onOpenPlatformLayout={onOpenPlatformLayout}
        onRefreshActiveView={onRefreshActiveView}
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
        onSelectPage={setPage}
        onOpenPlatformLayout={onOpenPlatformLayout}
        onRefreshActiveView={onRefreshActiveView}
      />

      <div className="meridian-body">
        <div className="main-wrapper meridian-main-wrapper">
          {renderWorkspaceContent()}
        </div>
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

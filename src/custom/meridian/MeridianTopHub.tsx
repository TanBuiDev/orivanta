import { useRef, type KeyboardEvent } from 'react';
import {
  FileText,
  Moon,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ORIVANTA_NAME } from '../brand';
import {
  MERIDIAN_WORKSPACES,
  type MeridianWorkspaceId,
} from './navigationAdapter';
import type { MeridianResolvedTheme } from './useMeridianUIState';

const APP_DISPLAY_NAME =
  import.meta.env.VITE_ORIVANTA_PROFILE === 'dev' ? `${ORIVANTA_NAME} Dev` : ORIVANTA_NAME;

interface MeridianTopHubProps {
  activeWorkspace: MeridianWorkspaceId;
  onSelectWorkspace: (workspace: MeridianWorkspaceId) => void;
  onOpenCommandPalette: () => void;
  currentLanguage?: string;
  onSelectLanguage?: (language: 'vi' | 'en') => void;
  resolvedTheme: MeridianResolvedTheme;
  onToggleTheme: () => void;
  onOpenLogViewer: () => void;
  onOpenPlatformLayout: () => void;
  onRefreshActiveView: () => void;
  easterEggClickCount: number;
  onEasterEggTriggerClick: () => void;
  hasBreakoutSession: boolean;
  updateActionState: 'hidden' | 'available' | 'downloading' | 'installing' | 'ready';
  updateProgress: number;
  onUpdateActionClick: () => void;
  updateRemindersEnabled: boolean;
}

export function MeridianTopHub({
  activeWorkspace,
  onSelectWorkspace,
  onOpenCommandPalette,
  resolvedTheme,
  onToggleTheme,
  onOpenLogViewer,
  onOpenPlatformLayout,
  onRefreshActiveView,
  easterEggClickCount: _easterEggClickCount,
  onEasterEggTriggerClick,
  hasBreakoutSession,
  updateActionState,
  updateProgress,
  onUpdateActionClick,
  updateRemindersEnabled,
}: MeridianTopHubProps) {
  const { t } = useTranslation();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const showUpdateButton =
    updateActionState !== 'hidden' &&
    (updateRemindersEnabled ||
      updateActionState === 'downloading' ||
      updateActionState === 'installing' ||
      updateActionState === 'ready');

  const handleNavKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    const count = MERIDIAN_WORKSPACES.length;
    let nextIndex = -1;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }
    if (nextIndex >= 0) {
      event.preventDefault();
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <header className="meridian-top-hub">
      <div className="meridian-top-hub-left">
        <button
          type="button"
          className={`meridian-brand-btn${hasBreakoutSession ? ' is-breakout-active' : ''}`}
          onClick={() => {
            if (hasBreakoutSession) {
              onEasterEggTriggerClick();
              return;
            }
            onSelectWorkspace('overview');
          }}
          aria-label={hasBreakoutSession ? t('breakout.resumeGameNav') : APP_DISPLAY_NAME}
          title={hasBreakoutSession ? t('breakout.resumeGameNav') : APP_DISPLAY_NAME}
        >
          <span className="meridian-brand-mark-wrap">
            <img className="meridian-brand-mark" src="/orivanta.png" alt="" />
          </span>
          <span className="meridian-brand-name">{APP_DISPLAY_NAME}</span>
        </button>

        <nav
          className="meridian-workspace-nav"
          aria-label={APP_DISPLAY_NAME}
        >
          {MERIDIAN_WORKSPACES.map((workspace, index) => {
            const active = activeWorkspace === workspace.id;
            return (
              <button
                key={workspace.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                className={`meridian-workspace-tab${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectWorkspace(workspace.id)}
                onKeyDown={(event) => handleNavKeyDown(index, event)}
              >
                <span>{t(workspace.labelKey)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="meridian-top-hub-right">
        {showUpdateButton ? (
          <button
            type="button"
            className="meridian-hub-pill-btn is-update"
            onClick={onUpdateActionClick}
            disabled={updateActionState === 'installing'}
          >
            <span>
              {updateActionState === 'downloading'
                ? `${Math.max(0, Math.min(100, Math.round(updateProgress)))}%`
                : updateActionState === 'ready'
                  ? t('nav.quickUpdate.restart')
                  : t('nav.quickUpdate.update')}
            </span>
          </button>
        ) : null}

        <button
          type="button"
          className="meridian-hub-search-btn"
          data-meridian-command-trigger="true"
          onClick={onOpenCommandPalette}
          aria-label={t('common.search')}
        >
          <Search size={14} aria-hidden="true" />
          <span className="meridian-hub-search-label">{t('common.search')}</span>
          <kbd className="meridian-hub-kbd">Ctrl+K</kbd>
        </button>

        <button
          type="button"
          className="meridian-hub-icon-btn"
          onClick={onRefreshActiveView}
          aria-label={t('common.refresh')}
          title={t('common.refresh')}
        >
          <RefreshCw size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="meridian-hub-icon-btn"
          onClick={onOpenPlatformLayout}
          aria-label={t('platformLayout.title')}
          title={t('platformLayout.title')}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="meridian-hub-icon-btn"
          onClick={onToggleTheme}
          aria-label={
            resolvedTheme === 'dark'
              ? t('settings.general.themeLight')
              : t('settings.general.themeDark')
          }
          title={
            resolvedTheme === 'dark'
              ? t('settings.general.themeLight')
              : t('settings.general.themeDark')
          }
        >
          {resolvedTheme === 'dark' ? (
            <Sun size={16} aria-hidden="true" />
          ) : (
            <Moon size={16} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          className="meridian-hub-icon-btn"
          onClick={onOpenLogViewer}
          aria-label={t('nav.logs')}
          title={t('nav.logs')}
        >
          <FileText size={16} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

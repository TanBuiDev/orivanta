import { useRef, type KeyboardEvent } from 'react';
import {
  FileText,
  Moon,
  PanelLeft,
  Search,
  Sun,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ORIVANTA_NAME } from '../brand';
import { meridianKey } from './meridianI18n';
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
  currentLanguage: string;
  onSelectLanguage: (language: 'vi' | 'en') => void;
  resolvedTheme: MeridianResolvedTheme;
  onToggleTheme: () => void;
  onOpenLogViewer: () => void;
  onSwitchToLegacyShell: () => void;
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
  currentLanguage,
  onSelectLanguage,
  resolvedTheme,
  onToggleTheme,
  onOpenLogViewer,
  onSwitchToLegacyShell,
  easterEggClickCount,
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

  const isKnownBilingual = currentLanguage === 'vi' || currentLanguage === 'en';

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
          onClick={onEasterEggTriggerClick}
          aria-label={hasBreakoutSession ? t('breakout.resumeGameNav', 'Resume game') : APP_DISPLAY_NAME}
          title={hasBreakoutSession ? t('breakout.resumeGameNav', 'Resume game') : APP_DISPLAY_NAME}
        >
          <span className="meridian-brand-mark-wrap">
            <img className="meridian-brand-mark" src="/orivanta.png" alt="" />
          </span>
          <span className="meridian-brand-name">{APP_DISPLAY_NAME}</span>
          {!hasBreakoutSession && easterEggClickCount > 0 ? (
            <span className="meridian-brand-badge">{easterEggClickCount}</span>
          ) : null}
        </button>

        <nav
          className="meridian-workspace-nav"
          aria-label={t(meridianKey('nav.ariaLabel'))}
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
                  ? t(meridianKey('topHub.updateReady'))
                  : t(meridianKey('topHub.updateAvailable'))}
            </span>
          </button>
        ) : null}

        <button
          type="button"
          className="meridian-hub-search-btn"
          data-meridian-command-trigger="true"
          onClick={onOpenCommandPalette}
          aria-label={t(meridianKey('topHub.search'))}
        >
          <Search size={14} aria-hidden="true" />
          <span className="meridian-hub-search-label">{t(meridianKey('topHub.search'))}</span>
          <kbd className="meridian-hub-kbd">{t(meridianKey('topHub.searchShortcut'))}</kbd>
        </button>

        <div
          className="meridian-lang-switch"
          role="group"
          aria-label={t(meridianKey('topHub.languageLabel'))}
        >
          {!isKnownBilingual ? (
            <span className="meridian-lang-legacy-tag" title={currentLanguage}>
              {currentLanguage.toUpperCase()}
            </span>
          ) : null}
          <button
            type="button"
            className={`meridian-lang-btn${currentLanguage === 'vi' ? ' is-active' : ''}`}
            aria-pressed={currentLanguage === 'vi'}
            onClick={() => onSelectLanguage('vi')}
          >
            VI
          </button>
          <button
            type="button"
            className={`meridian-lang-btn${currentLanguage === 'en' ? ' is-active' : ''}`}
            aria-pressed={currentLanguage === 'en'}
            onClick={() => onSelectLanguage('en')}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          className="meridian-hub-icon-btn"
          onClick={onToggleTheme}
          aria-label={
            resolvedTheme === 'dark'
              ? t(meridianKey('topHub.themeLight'))
              : t(meridianKey('topHub.themeDark'))
          }
          title={
            resolvedTheme === 'dark'
              ? t(meridianKey('topHub.themeLight'))
              : t(meridianKey('topHub.themeDark'))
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
          aria-label={t(meridianKey('topHub.logs'))}
          title={t(meridianKey('topHub.logs'))}
        >
          <FileText size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="meridian-hub-icon-btn"
          onClick={onSwitchToLegacyShell}
          aria-label={t(meridianKey('topHub.switchToLegacy'))}
          title={t(meridianKey('topHub.switchToLegacy'))}
        >
          <PanelLeft size={16} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

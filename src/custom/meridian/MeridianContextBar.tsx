import { PanelRight, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';
import { meridianKey } from './meridianI18n';
import { MeridianProviderSwitcher } from './MeridianProviderSwitcher';
import {
  MERIDIAN_WORKSPACES,
  type MeridianProviderEntry,
  type MeridianSubRouteSpec,
  type MeridianWorkspaceId,
} from './navigationAdapter';

interface MeridianContextBarProps {
  activeWorkspace: MeridianWorkspaceId;
  activePage: Page;
  activePlatformId: PlatformId | null;
  primaryEntries: MeridianProviderEntry[];
  overflowEntries: MeridianProviderEntry[];
  subRoutes: MeridianSubRouteSpec[];
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  onSelectPage: (page: Page) => void;
  onOpenPlatformLayout: () => void;
  onRefreshActiveView: () => void;
}

export function MeridianContextBar({
  activeWorkspace,
  activePage,
  activePlatformId,
  primaryEntries,
  overflowEntries,
  subRoutes,
  inspectorOpen,
  onToggleInspector,
  onSelectPage,
  onOpenPlatformLayout,
  onRefreshActiveView,
}: MeridianContextBarProps) {
  const { t } = useTranslation();
  const workspaceSpec = MERIDIAN_WORKSPACES.find((item) => item.id === activeWorkspace);

  return (
    <section
      className="meridian-context-bar"
      aria-label={workspaceSpec ? t(workspaceSpec.labelKey) : undefined}
    >
      <div className="meridian-context-primary">
        {activeWorkspace === 'accounts' ? (
          <MeridianProviderSwitcher
            primaryEntries={primaryEntries}
            overflowEntries={overflowEntries}
            activePlatformId={activePlatformId}
            onSelectPage={onSelectPage}
            onOpenPlatformLayout={onOpenPlatformLayout}
          />
        ) : (
          <div className="meridian-context-heading">
            <h1 className="meridian-context-title">
              {workspaceSpec ? t(workspaceSpec.labelKey) : ''}
            </h1>
            <p className="meridian-context-subtitle">
              {workspaceSpec ? t(workspaceSpec.subtitleKey) : ''}
            </p>
          </div>
        )}

        <div className="meridian-context-actions">
          <button
            type="button"
            className="meridian-ctx-btn"
            onClick={onRefreshActiveView}
            title={t(meridianKey('context.refresh'))}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>{t(meridianKey('context.refresh'))}</span>
          </button>

          <button
            type="button"
            className="meridian-ctx-btn"
            onClick={onOpenPlatformLayout}
            title={t(meridianKey('topHub.platformLayout'))}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span className="meridian-ctx-btn-label">
              {t(meridianKey('topHub.platformLayout'))}
            </span>
          </button>

          <button
            type="button"
            className={`meridian-ctx-btn${inspectorOpen ? ' is-active' : ''}`}
            aria-expanded={inspectorOpen}
            onClick={onToggleInspector}
          >
            <PanelRight size={14} aria-hidden="true" />
            <span>{t(meridianKey('context.inspectorToggle'))}</span>
          </button>
        </div>
      </div>

      {subRoutes.length > 0 ? (
        <div className="meridian-subnav-row" role="navigation">
          {subRoutes.map((route) => {
            const active = activePage === route.page;
            return (
              <button
                key={route.id}
                type="button"
                className={`meridian-subnav-pill${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectPage(route.page)}
              >
                {t(route.labelKey)}
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}

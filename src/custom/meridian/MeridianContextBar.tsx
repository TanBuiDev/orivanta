import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';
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
  onSelectPage,
  onOpenPlatformLayout,
}: MeridianContextBarProps) {
  const { t } = useTranslation();
  const workspaceSpec = MERIDIAN_WORKSPACES.find((item) => item.id === activeWorkspace);

  const visiblePlatformCount =
    primaryEntries.filter((entry) => !entry.disabled).length +
    overflowEntries.filter((entry) => !entry.disabled).length;
  const showProviderSwitcher = activeWorkspace === 'accounts' && visiblePlatformCount > 1;
  const showSubRoutes = activeWorkspace !== 'overview' && subRoutes.length > 1;

  if (!showProviderSwitcher && !showSubRoutes) {
    return null;
  }

  return (
    <section
      className="meridian-context-bar"
      aria-label={workspaceSpec ? t(workspaceSpec.labelKey) : undefined}
    >
      {showProviderSwitcher ? (
        <div className="meridian-context-primary">
          <MeridianProviderSwitcher
            primaryEntries={primaryEntries}
            overflowEntries={overflowEntries}
            activePlatformId={activePlatformId}
            onSelectPage={onSelectPage}
            onOpenPlatformLayout={onOpenPlatformLayout}
          />
        </div>
      ) : null}

      {showSubRoutes ? (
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

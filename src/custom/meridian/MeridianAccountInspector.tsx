import { useEffect } from 'react';
import { FileText, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';
import { getPlatformLabel, renderPlatformIcon } from '../../utils/platformMeta';
import { meridianKey } from './meridianI18n';
import { MeridianStatusPill } from './MeridianStatusPill';
import {
  MERIDIAN_WORKSPACES,
  type MeridianSubRouteSpec,
  type MeridianWorkspaceId,
} from './navigationAdapter';

interface MeridianAccountInspectorProps {
  open: boolean;
  onClose: () => void;
  activeWorkspace: MeridianWorkspaceId;
  activePage: Page;
  activePlatformId: PlatformId | null;
  subRoutes: MeridianSubRouteSpec[];
  onSelectPage: (page: Page) => void;
  onRefreshActiveView: () => void;
  onOpenPlatformLayout: () => void;
  onOpenLogViewer: () => void;
}

export function MeridianAccountInspector({
  open,
  onClose,
  activeWorkspace,
  activePage,
  activePlatformId,
  subRoutes,
  onSelectPage,
  onRefreshActiveView,
  onOpenPlatformLayout,
  onOpenLogViewer,
}: MeridianAccountInspectorProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const workspaceSpec = MERIDIAN_WORKSPACES.find((item) => item.id === activeWorkspace);
  const providerLabel = activePlatformId
    ? getPlatformLabel(activePlatformId, t)
    : t('common.none', 'None');

  return (
    <aside
      className="meridian-inspector"
      aria-label={t(meridianKey('inspector.title'))}
    >
      <div className="meridian-inspector-header">
        <h2 className="meridian-inspector-title">
          {t(meridianKey('inspector.title'))}
        </h2>
        <button
          type="button"
          className="meridian-inspector-close"
          onClick={onClose}
          aria-label={t(meridianKey('inspector.close'))}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="meridian-inspector-body">
        <div className="meridian-inspector-card">
          <div className="meridian-inspector-row">
            <span className="meridian-inspector-label">
              {t(meridianKey('inspector.currentWorkspace'))}
            </span>
            <strong className="meridian-inspector-value">
              {workspaceSpec ? t(workspaceSpec.labelKey) : activeWorkspace}
            </strong>
          </div>
          <div className="meridian-inspector-row">
            <span className="meridian-inspector-label">
              {t(meridianKey('inspector.currentProvider'))}
            </span>
            <span className="meridian-inspector-provider">
              {activePlatformId ? (
                <span className="meridian-inspector-provider-icon" aria-hidden="true">
                  {renderPlatformIcon(activePlatformId, 14)}
                </span>
              ) : null}
              <strong className="meridian-inspector-value">{providerLabel}</strong>
            </span>
          </div>
          <div className="meridian-inspector-row">
            <span className="meridian-inspector-label">
              {t(meridianKey('inspector.statusLabel'))}
            </span>
            <MeridianStatusPill tone="ready" compact />
          </div>
        </div>

        {subRoutes.length > 0 ? (
          <div className="meridian-inspector-section">
            <h3 className="meridian-inspector-section-title">
              {workspaceSpec ? t(workspaceSpec.labelKey) : ''}
            </h3>
            <div className="meridian-inspector-links">
              {subRoutes.map((route) => {
                const active = activePage === route.page;
                return (
                  <button
                    key={route.id}
                    type="button"
                    className={`meridian-inspector-link${active ? ' is-active' : ''}`}
                    onClick={() => onSelectPage(route.page)}
                  >
                    {t(route.labelKey)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="meridian-inspector-section">
          <h3 className="meridian-inspector-section-title">
            {t(meridianKey('inspector.quickActions'))}
          </h3>
          <div className="meridian-inspector-actions">
            <button
              type="button"
              className="meridian-inspector-action-btn"
              onClick={onRefreshActiveView}
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>{t(meridianKey('inspector.refreshView'))}</span>
            </button>
            <button
              type="button"
              className="meridian-inspector-action-btn"
              onClick={onOpenPlatformLayout}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>{t(meridianKey('inspector.openPlatformLayout'))}</span>
            </button>
            <button
              type="button"
              className="meridian-inspector-action-btn"
              onClick={onOpenLogViewer}
            >
              <FileText size={14} aria-hidden="true" />
              <span>{t(meridianKey('inspector.openLogs'))}</span>
            </button>
          </div>
        </div>

        <p className="meridian-inspector-hint">{t(meridianKey('inspector.hintP1'))}</p>
      </div>
    </aside>
  );
}

import { useEffect } from 'react';
import { ArrowDown, FileText, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';
import { getPlatformLabel, renderPlatformIcon } from '../../utils/platformMeta';
import type { MeridianAccountRow } from './accountExplorerModel';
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
  selectedAccount: MeridianAccountRow | null;
  onClearSelectedAccount: () => void;
  subRoutes: MeridianSubRouteSpec[];
  onSelectPage: (page: Page) => void;
  onRefreshActiveView: () => void;
  onOpenPlatformLayout: () => void;
  onOpenLogViewer: () => void;
}

function formatInspectorDate(timestamp: number | null): string {
  if (!timestamp) {
    return '—';
  }
  const ms = timestamp > 10_000_000_000 ? timestamp : timestamp * 1000;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleString();
}

export function MeridianAccountInspector({
  open,
  onClose,
  activeWorkspace,
  activePage,
  activePlatformId,
  selectedAccount,
  onClearSelectedAccount,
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

  const handleScrollToController = () => {
    const target = document.querySelector<HTMLElement>('[data-meridian-controller-surface="true"]');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside
      className="meridian-inspector"
      aria-label={t(meridianKey('inspector.title'))}
    >
      <div className="meridian-inspector-header">
        <h2 className="meridian-inspector-title">
          {selectedAccount
            ? t(meridianKey('inspector.selectedAccountTitle'))
            : t(meridianKey('inspector.title'))}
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
        {selectedAccount ? (
          <>
            <div className="meridian-inspector-card">
              <div className="meridian-inspector-account-head">
                <span className="meridian-inspector-provider-icon" aria-hidden="true">
                  {renderPlatformIcon(selectedAccount.platformId, 16)}
                </span>
                <div className="meridian-inspector-account-titles">
                  <strong className="meridian-inspector-account-name">
                    {selectedAccount.displayName}
                  </strong>
                  <span className="meridian-inspector-label">
                    {selectedAccount.providerLabel}
                  </span>
                </div>
                <MeridianStatusPill tone={selectedAccount.statusTone} compact />
              </div>

              <div className="meridian-inspector-row">
                <span className="meridian-inspector-label">
                  {t(meridianKey('inspector.planLabel'))}
                </span>
                <strong className="meridian-inspector-value">{selectedAccount.planLabel}</strong>
              </div>

              <div className="meridian-inspector-row">
                <span className="meridian-inspector-label">
                  {t(meridianKey('inspector.lastUsedLabel'))}
                </span>
                <span className="meridian-inspector-value">
                  {formatInspectorDate(selectedAccount.lastUsedAt)}
                </span>
              </div>

              {selectedAccount.sublineText ? (
                <div className="meridian-inspector-subline">{selectedAccount.sublineText}</div>
              ) : null}
            </div>

            <div className="meridian-inspector-section">
              <h3 className="meridian-inspector-section-title">
                {t(meridianKey('inspector.quotaWindowsTitle'))}
              </h3>
              {selectedAccount.quotaItems.length === 0 ? (
                <p className="meridian-inspector-hint">
                  {t(meridianKey('status.unknown'))}
                </p>
              ) : (
                <div className="meridian-inspector-quotas">
                  {selectedAccount.quotaItems.map((metric) => (
                    <div key={metric.key} className="meridian-inspector-quota-item">
                      <div className="meridian-inspector-quota-head">
                        <span>{metric.label}</span>
                        <strong>{metric.valueText}</strong>
                      </div>
                      <div className="meridian-inspector-quota-track">
                        <div
                          className="meridian-inspector-quota-fill"
                          style={{
                            width: `${Math.max(0, Math.min(100, metric.progressPercent ?? metric.percentage))}%`,
                          }}
                        />
                      </div>
                      {metric.resetText ? (
                        <div className="meridian-inspector-quota-reset">{metric.resetText}</div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="meridian-inspector-section">
              <h3 className="meridian-inspector-section-title">
                {t(meridianKey('inspector.tagsLabel'))}
              </h3>
              {selectedAccount.tags.length === 0 ? (
                <span className="meridian-inspector-hint">
                  {t(meridianKey('inspector.noTags'))}
                </span>
              ) : (
                <div className="meridian-inspector-tags">
                  {selectedAccount.tags.map((tag) => (
                    <span key={tag} className="meridian-inspector-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="meridian-inspector-actions">
              <button
                type="button"
                className="meridian-inspector-action-btn"
                onClick={handleScrollToController}
              >
                <ArrowDown size={14} aria-hidden="true" />
                <span>{t(meridianKey('inspector.scrollToController'))}</span>
              </button>
              <button
                type="button"
                className="meridian-inspector-action-btn"
                onClick={onClearSelectedAccount}
              >
                <X size={14} aria-hidden="true" />
                <span>{t(meridianKey('inspector.clearSelection'))}</span>
              </button>
            </div>
          </>
        ) : (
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
        )}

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

        {!selectedAccount ? (
          <p className="meridian-inspector-hint">{t(meridianKey('inspector.hintP1'))}</p>
        ) : null}
      </div>
    </aside>
  );
}

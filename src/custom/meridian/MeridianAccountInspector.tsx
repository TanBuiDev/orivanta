import { useEffect } from 'react';
import { ArrowDown, FileText, RefreshCw, SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';
import { getPlatformLabel, renderPlatformIcon } from '../../utils/platformMeta';
import type { MeridianAccountRow } from './accountExplorerModel';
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
    : t('common.none');

  const handleScrollToController = () => {
    const target = document.querySelector<HTMLElement>('[data-meridian-controller-surface="true"]');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside
      className="meridian-inspector"
      aria-label={t('common.detail')}
    >
      <div className="meridian-inspector-header">
        <h2 className="meridian-inspector-title">
          {t('common.detail')}
        </h2>
        <button
          type="button"
          className="meridian-inspector-close"
          onClick={onClose}
          aria-label={t('common.close')}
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
                  {t('common.shared.columns.plan')}
                </span>
                <strong className="meridian-inspector-value">{selectedAccount.planLabel}</strong>
              </div>

              <div className="meridian-inspector-row">
                <span className="meridian-inspector-label">
                  {t('accounts.columns.lastUsed')}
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
                {t('accounts.columns.quota')}
              </h3>
              {selectedAccount.quotaItems.length === 0 ? (
                <p className="meridian-inspector-hint">
                  {t('common.unknown')}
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
                {t('codex.filters.chipTags')}
              </h3>
              {selectedAccount.tags.length === 0 ? (
                <span className="meridian-inspector-hint">
                  {t('common.none')}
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
                <span>{t('accounts.columns.actions')}</span>
              </button>
              <button
                type="button"
                className="meridian-inspector-action-btn"
                onClick={onClearSelectedAccount}
              >
                <X size={14} aria-hidden="true" />
                <span>{t('common.close')}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="meridian-inspector-card">
            <div className="meridian-inspector-row">
              <span className="meridian-inspector-label">
                {t('dashboard.summary.label')}
              </span>
              <strong className="meridian-inspector-value">
                {workspaceSpec ? t(workspaceSpec.labelKey) : activeWorkspace}
              </strong>
            </div>
            <div className="meridian-inspector-row">
              <span className="meridian-inspector-label">
                {t('common.codexUsage.provider')}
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
                {t('common.status')}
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
            {t('accounts.columns.actions')}
          </h3>
          <div className="meridian-inspector-actions">
            <button
              type="button"
              className="meridian-inspector-action-btn"
              onClick={onRefreshActiveView}
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>{t('common.refresh')}</span>
            </button>
            <button
              type="button"
              className="meridian-inspector-action-btn"
              onClick={onOpenPlatformLayout}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>{t('platformLayout.title')}</span>
            </button>
            <button
              type="button"
              className="meridian-inspector-action-btn"
              onClick={onOpenLogViewer}
            >
              <FileText size={14} aria-hidden="true" />
              <span>{t('nav.logs')}</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

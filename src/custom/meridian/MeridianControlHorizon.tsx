import { useMemo, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  FileText,
  Layers,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import { renderPlatformIcon } from '../../utils/platformMeta';
import {
  computeControlHorizonMetrics,
  type MeridianAccountRow,
  type MeridianProviderSummary,
} from './accountExplorerModel';
import { MeridianStatusPill } from './MeridianStatusPill';

interface MeridianControlHorizonProps {
  providerSummaries: MeridianProviderSummary[];
  attentionRows: MeridianAccountRow[];
  onNavigate: (page: Page) => void;
  onInspectAccount: (row: MeridianAccountRow) => void;
  onOpenPlatformLayout: () => void;
  onOpenLogViewer: () => void;
  onRefreshActiveView: () => void;
  children: ReactNode;
}

export function MeridianControlHorizon({
  providerSummaries,
  attentionRows,
  onNavigate,
  onInspectAccount,
  onOpenPlatformLayout,
  onOpenLogViewer,
  onRefreshActiveView,
  children,
}: MeridianControlHorizonProps) {
  const { t } = useTranslation();
  const [viewMode, setViewMode] = useState<'horizon' | 'cards'>('horizon');

  const metrics = useMemo(
    () => computeControlHorizonMetrics(providerSummaries),
    [providerSummaries],
  );
  const defaultAccountsPage: Page = providerSummaries[0]?.targetPage ?? 'overview';

  return (
    <div className="meridian-horizon">
      <div className="meridian-horizon-header">
        <div>
          <h2 className="meridian-horizon-title">{t('dashboard.title')}</h2>
          <p className="meridian-horizon-subtitle">
            {metrics.activeProvidersCount} / {metrics.totalVisibleProviders} · {t('dashboard.stats.providers')}
          </p>
        </div>

        <div className="meridian-view-segmented" role="group" aria-label={t('dashboard.summary.label')}>
          <button
            type="button"
            className={`meridian-seg-btn${viewMode === 'horizon' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'horizon'}
            onClick={() => setViewMode('horizon')}
          >
            {t('dashboard.summary.label')}
          </button>
          <button
            type="button"
            className={`meridian-seg-btn${viewMode === 'cards' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'cards'}
            onClick={() => setViewMode('cards')}
          >
            {t('dashboard.viewAllAccounts')}
          </button>
        </div>
      </div>

      {viewMode === 'horizon' ? (
        <>
          <div className="meridian-kpi-grid">
            <div className="meridian-kpi-tile">
              <div className="meridian-kpi-head">
                <span className="meridian-kpi-label">
                  {t('dashboard.totalAccounts')}
                </span>
                <Users size={16} aria-hidden="true" />
              </div>
              <div className="meridian-kpi-value">{metrics.totalAccounts}</div>
            </div>

            <div className="meridian-kpi-tile">
              <div className="meridian-kpi-head">
                <span className="meridian-kpi-label">
                  {t('codex.resetHistory.legacyReasonQuota')}
                </span>
                <AlertTriangle size={16} aria-hidden="true" />
              </div>
              <div className="meridian-kpi-value">{metrics.needsAttentionCount}</div>
            </div>

            <div className="meridian-kpi-tile">
              <div className="meridian-kpi-head">
                <span className="meridian-kpi-label">
                  {t('dashboard.stats.providers')}
                </span>
                <Layers size={16} aria-hidden="true" />
              </div>
              <div className="meridian-kpi-value">
                {metrics.activeProvidersCount} / {metrics.totalVisibleProviders}
              </div>
            </div>
          </div>

          {metrics.totalAccounts === 0 ? (
            <div className="meridian-empty-panel">
              <p className="meridian-empty-title">{t('dashboard.noAccount')}</p>
              <div className="meridian-empty-actions">
                <button
                  type="button"
                  className="meridian-btn-primary"
                  onClick={() => onNavigate(defaultAccountsPage)}
                >
                  {t('dashboard.viewAllAccounts')}
                </button>
                <button
                  type="button"
                  className="meridian-ctx-btn"
                  onClick={() => onNavigate('manual')}
                >
                  <BookOpen size={14} aria-hidden="true" />
                  <span>{t('nav.manual')}</span>
                </button>
              </div>
            </div>
          ) : null}

          <div className="meridian-horizon-split">
            <section className="meridian-panel" aria-label={t('dashboard.stats.providers')}>
              <div className="meridian-panel-header">
                <h3 className="meridian-panel-title">
                  {t('dashboard.stats.providers')}
                </h3>
                <button
                  type="button"
                  className="meridian-ctx-btn"
                  onClick={onOpenPlatformLayout}
                >
                  <SlidersHorizontal size={13} aria-hidden="true" />
                  <span>{t('platformLayout.title')}</span>
                </button>
              </div>

              <div className="meridian-provider-health-list">
                {providerSummaries.length === 0 ? (
                  <p className="meridian-panel-empty">{t('dashboard.noData')}</p>
                ) : (
                  providerSummaries.map((summary) => (
                    <button
                      key={summary.platformId}
                      type="button"
                      className="meridian-provider-health-row"
                      onClick={() => onNavigate(summary.targetPage)}
                    >
                      <span className="meridian-provider-health-icon" aria-hidden="true">
                        {renderPlatformIcon(summary.platformId, 18)}
                      </span>
                      <span className="meridian-provider-health-main">
                        <span className="meridian-provider-health-name">{summary.label}</span>
                        <span className="meridian-provider-health-meta">
                          {summary.accountCount}
                          {summary.activeAccountName
                            ? ` · ${t('accounts.status.current')}: ${summary.activeAccountName}`
                            : ''}
                        </span>
                      </span>
                      <span className="meridian-provider-health-right">
                        <span className="meridian-provider-health-quota">
                          {summary.activePrimaryText ?? '—'}
                        </span>
                        <MeridianStatusPill tone={summary.statusTone} compact />
                        <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </button>
                  ))
                )}
              </div>
            </section>

            <div className="meridian-horizon-side">
              <section className="meridian-panel" aria-label={t('accounts.columns.actions')}>
                <div className="meridian-panel-header">
                  <h3 className="meridian-panel-title">
                    {t('accounts.columns.actions')}
                  </h3>
                </div>
                <div className="meridian-quick-actions-list">
                  <button
                    type="button"
                    className="meridian-inspector-action-btn"
                    onClick={() => onNavigate(defaultAccountsPage)}
                  >
                    <Users size={14} aria-hidden="true" />
                    <span>{t('dashboard.viewAllAccounts')}</span>
                  </button>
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
                    onClick={() => onNavigate('2fa')}
                  >
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>{t('nav.2faManager')}</span>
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
              </section>

              <section className="meridian-panel" aria-label={t('codex.resetHistory.legacyReasonQuota')}>
                <div className="meridian-panel-header">
                  <h3 className="meridian-panel-title">
                    {t('codex.resetHistory.legacyReasonQuota')}
                  </h3>
                </div>
                {attentionRows.length === 0 ? (
                  <p className="meridian-panel-empty">
                    {t('dashboard.noData')}
                  </p>
                ) : (
                  <div className="meridian-attention-list">
                    {attentionRows.slice(0, 8).map((row) => (
                      <button
                        key={`${row.platformId}:${row.id}`}
                        type="button"
                        className="meridian-attention-row"
                        onClick={() => {
                          onInspectAccount(row);
                        }}
                      >
                        <span className="meridian-attention-main">
                          <span className="meridian-attention-name">{row.displayName}</span>
                          <span className="meridian-attention-meta">
                            {row.providerLabel}
                            {row.primaryMetric ? ` · ${row.primaryMetric.valueText}` : ''}
                          </span>
                        </span>
                        <MeridianStatusPill tone={row.statusTone} compact />
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </>
      ) : null}

      <div className="meridian-legacy-embed" hidden={viewMode === 'horizon'}>
        {children}
      </div>
    </div>
  );
}

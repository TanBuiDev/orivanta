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
import { meridianKey } from './meridianI18n';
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

  return (
    <div className="meridian-horizon">
      <div className="meridian-horizon-header">
        <div>
          <h2 className="meridian-horizon-title">{t(meridianKey('overview.title'))}</h2>
          <p className="meridian-horizon-subtitle">{t(meridianKey('overview.welcome'))}</p>
        </div>

        <div className="meridian-view-segmented" role="group" aria-label={t(meridianKey('usage.switchViewLabel'))}>
          <button
            type="button"
            className={`meridian-seg-btn${viewMode === 'horizon' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'horizon'}
            onClick={() => setViewMode('horizon')}
          >
            {t(meridianKey('overview.viewModeHorizon'))}
          </button>
          <button
            type="button"
            className={`meridian-seg-btn${viewMode === 'cards' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'cards'}
            onClick={() => setViewMode('cards')}
          >
            {t(meridianKey('overview.viewModeCards'))}
          </button>
        </div>
      </div>

      {viewMode === 'horizon' ? (
        <>
          <div className="meridian-kpi-grid">
            <div className="meridian-kpi-tile">
              <div className="meridian-kpi-head">
                <span className="meridian-kpi-label">
                  {t(meridianKey('overview.kpiTotalAccounts'))}
                </span>
                <Users size={16} aria-hidden="true" />
              </div>
              <div className="meridian-kpi-value">{metrics.totalAccounts}</div>
            </div>

            <div className="meridian-kpi-tile">
              <div className="meridian-kpi-head">
                <span className="meridian-kpi-label">
                  {t(meridianKey('overview.kpiNeedsAttention'))}
                </span>
                <AlertTriangle size={16} aria-hidden="true" />
              </div>
              <div className="meridian-kpi-value">{metrics.needsAttentionCount}</div>
            </div>

            <div className="meridian-kpi-tile">
              <div className="meridian-kpi-head">
                <span className="meridian-kpi-label">
                  {t(meridianKey('overview.kpiActiveProviders'))}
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
              <p className="meridian-empty-title">{t(meridianKey('overview.noAccountsYet'))}</p>
              <div className="meridian-empty-actions">
                <button
                  type="button"
                  className="meridian-btn-primary"
                  onClick={() => onNavigate('overview')}
                >
                  {t(meridianKey('overview.addFirstAccount'))}
                </button>
                <button
                  type="button"
                  className="meridian-ctx-btn"
                  onClick={() => onNavigate('manual')}
                >
                  <BookOpen size={14} aria-hidden="true" />
                  <span>{t(meridianKey('overview.openManual'))}</span>
                </button>
              </div>
            </div>
          ) : null}

          <div className="meridian-horizon-split">
            <section className="meridian-panel" aria-label={t(meridianKey('overview.providersHealthTitle'))}>
              <div className="meridian-panel-header">
                <h3 className="meridian-panel-title">
                  {t(meridianKey('overview.providersHealthTitle'))}
                </h3>
                <button
                  type="button"
                  className="meridian-ctx-btn"
                  onClick={onOpenPlatformLayout}
                >
                  <SlidersHorizontal size={13} aria-hidden="true" />
                  <span>{t(meridianKey('topHub.platformLayout'))}</span>
                </button>
              </div>

              <div className="meridian-provider-health-list">
                {providerSummaries.map((summary) => (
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
                        {t(meridianKey('overview.accountsCount'), { count: summary.accountCount })}
                        {summary.activeAccountName
                          ? ` · ${t(meridianKey('overview.activeAccountLabel'))}: ${summary.activeAccountName}`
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
                ))}
              </div>
            </section>

            <div className="meridian-horizon-side">
              <section className="meridian-panel" aria-label={t(meridianKey('overview.quickActionsTitle'))}>
                <div className="meridian-panel-header">
                  <h3 className="meridian-panel-title">
                    {t(meridianKey('overview.quickActionsTitle'))}
                  </h3>
                </div>
                <div className="meridian-quick-actions-list">
                  <button
                    type="button"
                    className="meridian-inspector-action-btn"
                    onClick={() => onNavigate('overview')}
                  >
                    <Users size={14} aria-hidden="true" />
                    <span>{t(meridianKey('overview.addFirstAccount'))}</span>
                  </button>
                  <button
                    type="button"
                    className="meridian-inspector-action-btn"
                    onClick={onRefreshActiveView}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    <span>{t(meridianKey('context.refresh'))}</span>
                  </button>
                  <button
                    type="button"
                    className="meridian-inspector-action-btn"
                    onClick={() => onNavigate('2fa')}
                  >
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>{t(meridianKey('tools.twoFactor'))}</span>
                  </button>
                  <button
                    type="button"
                    className="meridian-inspector-action-btn"
                    onClick={onOpenLogViewer}
                  >
                    <FileText size={14} aria-hidden="true" />
                    <span>{t(meridianKey('topHub.logs'))}</span>
                  </button>
                </div>
              </section>

              <section className="meridian-panel" aria-label={t(meridianKey('overview.attentionTitle'))}>
                <div className="meridian-panel-header">
                  <h3 className="meridian-panel-title">
                    {t(meridianKey('overview.attentionTitle'))}
                  </h3>
                </div>
                {attentionRows.length === 0 ? (
                  <p className="meridian-panel-empty">
                    {t(meridianKey('overview.attentionEmpty'))}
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
      ) : (
        <div className="meridian-legacy-embed">{children}</div>
      )}
    </div>
  );
}

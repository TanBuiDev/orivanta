import { useMemo, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Clock,
  Layers,
  Play,
  RefreshCw,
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
  onSwitchAccount?: (row: MeridianAccountRow) => Promise<void> | void;
  onOpenPlatformLayout?: () => void;
  onOpenLogViewer: () => void;
  onRefreshActiveView?: () => void;
  children?: ReactNode;
}

function getQuotaToneColor(pct: number): string {
  if (pct <= 20) return 'var(--meridian-danger, #ef4444)';
  if (pct <= 50) return 'var(--meridian-warning, #f59e0b)';
  return 'var(--meridian-success, #22c55e)';
}

function getLowestQuotaMetric(row: MeridianAccountRow) {
  if (row.quotaItems.length === 0) return row.primaryMetric;
  return row.quotaItems.reduce((lowest, item) => {
    const lowestPct = lowest.progressPercent ?? lowest.percentage ?? 100;
    const itemPct = item.progressPercent ?? item.percentage ?? 100;
    return itemPct < lowestPct ? item : lowest;
  });
}

export function MeridianControlHorizon({
  providerSummaries,
  attentionRows,
  onNavigate,
  onInspectAccount,
  onSwitchAccount,
  onRefreshActiveView,
}: MeridianControlHorizonProps) {
  const { t } = useTranslation();
  const [switchingKey, setSwitchingKey] = useState<string | null>(null);

  const metrics = useMemo(
    () => computeControlHorizonMetrics(providerSummaries),
    [providerSummaries],
  );
  const defaultAccountsPage: Page = providerSummaries[0]?.targetPage ?? 'overview';

  const activeSpotlights = useMemo(
    () =>
      providerSummaries
        .map((summary) => ({
          summary,
          activeRow:
            summary.rows.find((r) => r.isCurrent) ?? summary.rows[0] ?? null,
        }))
        .filter((item) => item.activeRow !== null),
    [providerSummaries],
  );

  const attentionKeySet = useMemo(
    () => new Set(attentionRows.map((row) => `${row.platformId}:${row.id}`)),
    [attentionRows],
  );

  const standbyRows = useMemo(() => {
    const allReady: MeridianAccountRow[] = [];
    for (const summary of providerSummaries) {
      for (const row of summary.rows) {
        const key = `${row.platformId}:${row.id}`;
        if (!row.isCurrent && !attentionKeySet.has(key) && row.statusTone === 'ready') {
          allReady.push(row);
        }
      }
    }
    return allReady
      .sort((a, b) => {
        const aPct = getLowestQuotaMetric(a)?.percentage ?? 0;
        const bPct = getLowestQuotaMetric(b)?.percentage ?? 0;
        return bPct - aPct;
      })
      .slice(0, 6);
  }, [attentionKeySet, providerSummaries]);

  const readyCount = useMemo(() => {
    let count = 0;
    for (const summary of providerSummaries) {
      for (const row of summary.rows) {
        if (row.statusTone === 'ready') count += 1;
      }
    }
    return count;
  }, [providerSummaries]);

  const nearestResetText = useMemo(() => {
    for (const summary of providerSummaries) {
      for (const row of summary.rows) {
        if (row.primaryMetric?.resetText && row.primaryMetric.resetText !== '—') {
          return row.primaryMetric.resetText;
        }
      }
    }
    return '—';
  }, [providerSummaries]);

  const handleQuickSwitch = async (row: MeridianAccountRow) => {
    if (!onSwitchAccount) return;
    const key = `${row.platformId}:${row.id}`;
    setSwitchingKey(key);
    try {
      await Promise.resolve(onSwitchAccount(row));
    } finally {
      setSwitchingKey(null);
    }
  };

  return (
    <div className="meridian-horizon">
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
      ) : (
        <>
          <div className="meridian-bento-top">
            <section
              className="meridian-panel meridian-bento-hero"
              aria-label={t('meridian.overview.activeSpotlight', 'Active Account Quota')}
            >
              <div className="meridian-panel-header">
                <h3 className="meridian-panel-title">
                  {t('meridian.overview.activeSpotlight', 'Active Account Quota')}
                </h3>
                <div className="meridian-bento-hero-actions">
                  {onRefreshActiveView ? (
                    <button
                      type="button"
                      className="meridian-ctx-btn"
                      onClick={onRefreshActiveView}
                    >
                      <RefreshCw size={13} aria-hidden="true" />
                      <span>{t('common.refresh')}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="meridian-ctx-btn"
                    onClick={() => onNavigate(defaultAccountsPage)}
                  >
                    <span>{t('dashboard.viewAllAccounts')}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="meridian-spotlight-list">
                {activeSpotlights.map(({ summary, activeRow }) => {
                  if (!activeRow) return null;
                  return (
                    <div key={summary.platformId} className="meridian-spotlight-card">
                      <div className="meridian-spotlight-head">
                        <div className="meridian-spotlight-identity">
                          <span className="meridian-provider-health-icon" aria-hidden="true">
                            {renderPlatformIcon(summary.platformId, 20)}
                          </span>
                          <div className="meridian-spotlight-titles">
                            <span className="meridian-spotlight-account">
                              {activeRow.displayName}
                            </span>
                            <span className="meridian-spotlight-meta">
                              {summary.label} · {activeRow.planLabel}
                            </span>
                          </div>
                        </div>
                        <div className="meridian-spotlight-actions">
                          <MeridianStatusPill tone={activeRow.statusTone} compact />
                        </div>
                      </div>

                      {activeRow.quotaItems.length > 0 ? (
                        <div className="meridian-spotlight-quotas">
                          {activeRow.quotaItems.map((metric) => {
                            const pct = Math.max(
                              0,
                              Math.min(100, metric.progressPercent ?? metric.percentage),
                            );
                            return (
                              <div key={metric.key} className="meridian-spotlight-quota-item">
                                <div className="meridian-spotlight-quota-top">
                                  <span className="meridian-spotlight-quota-label">
                                    {metric.label}
                                  </span>
                                  <strong className="meridian-spotlight-quota-val">
                                    {metric.valueText}
                                  </strong>
                                </div>
                                <div className="meridian-spotlight-bar-track">
                                  <div
                                    className="meridian-spotlight-bar-fill"
                                    style={{
                                      width: `${pct}%`,
                                      backgroundColor: getQuotaToneColor(pct),
                                    }}
                                  />
                                </div>
                                {metric.resetText ? (
                                  <span className="meridian-spotlight-quota-reset">
                                    {metric.resetText}
                                  </span>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>

            <section
              className="meridian-panel meridian-bento-summary"
              aria-label={t('meridian.overview.systemSummary', 'System Summary')}
            >
              <div className="meridian-panel-header">
                <h3 className="meridian-panel-title">
                  {t('meridian.overview.systemSummary', 'System Summary')}
                </h3>
              </div>

              <div className="meridian-bento-stat-list">
                <div className="meridian-bento-stat-row">
                  <span className="meridian-bento-stat-label">
                    <Users size={14} aria-hidden="true" />
                    <span>{t('dashboard.totalAccounts')}</span>
                  </span>
                  <strong className="meridian-bento-stat-value">{metrics.totalAccounts}</strong>
                </div>

                <div className="meridian-bento-stat-row">
                  <span className="meridian-bento-stat-label">
                    <Layers size={14} aria-hidden="true" />
                    <span>{t('instances.status.ready')}</span>
                  </span>
                  <strong className="meridian-bento-stat-value">{readyCount}</strong>
                </div>

                <div className="meridian-bento-stat-row">
                  <span className="meridian-bento-stat-label">
                    <AlertTriangle size={14} aria-hidden="true" />
                    <span>{t('codex.resetHistory.legacyReasonQuota')}</span>
                  </span>
                  <strong className="meridian-bento-stat-value">
                    {metrics.needsAttentionCount}
                  </strong>
                </div>

                <div className="meridian-bento-stat-row">
                  <span className="meridian-bento-stat-label">
                    <Clock size={14} aria-hidden="true" />
                    <span>{t('meridian.overview.nearestReset', 'Nearest Reset')}</span>
                  </span>
                  <strong className="meridian-bento-stat-value meridian-bento-stat-value-sm">
                    {nearestResetText}
                  </strong>
                </div>
              </div>
            </section>
          </div>

          <div className={`meridian-bento-bottom${attentionRows.length > 0 ? ' has-attention' : ''}`}>
            {attentionRows.length > 0 ? (
              <section
                className="meridian-panel meridian-bento-attention-panel"
                aria-label={t('codex.resetHistory.legacyReasonQuota')}
              >
                <div className="meridian-panel-header">
                  <h3 className="meridian-panel-title">
                    {t('codex.resetHistory.legacyReasonQuota')}
                  </h3>
                  <span className="meridian-panel-count">{attentionRows.length}</span>
                </div>
                <div className="meridian-low-quota-list">
                  {attentionRows.slice(0, 6).map((row) => {
                    const lowest = getLowestQuotaMetric(row);
                    const pct = Math.max(0, Math.min(100, lowest?.percentage ?? 0));
                    return (
                      <div key={`${row.platformId}:${row.id}`} className="meridian-low-quota-item">
                        <div className="meridian-bento-standby-head">
                          <button
                            type="button"
                            className="meridian-bento-standby-name-btn"
                            onClick={() => onInspectAccount(row)}
                            title={row.displayName}
                          >
                            {row.displayName}
                          </button>
                          <MeridianStatusPill tone={row.statusTone} compact />
                        </div>
                        <div className="meridian-spotlight-bar-track">
                          <div
                            className="meridian-spotlight-bar-fill"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: getQuotaToneColor(pct),
                            }}
                          />
                        </div>
                        <div className="meridian-bento-standby-meta">
                          <span className="meridian-bento-standby-meta-text">
                            {lowest ? `${lowest.label} · ${lowest.valueText}` : row.providerLabel}
                            {lowest?.resetText && lowest.resetText !== '—'
                              ? ` · ${lowest.resetText}`
                              : ''}
                          </span>
                          <button
                            type="button"
                            className="meridian-ctx-btn meridian-ctx-btn-sm"
                            onClick={() => onInspectAccount(row)}
                            aria-label={t('dashboard.viewAllAccounts')}
                            title={t('dashboard.viewAllAccounts')}
                          >
                            <ArrowRight size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}

            <section
              className="meridian-panel meridian-bento-standby-panel"
              aria-label={t('meridian.overview.readyStandby', 'Ready Standby Accounts')}
            >
              <div className="meridian-panel-header">
                <h3 className="meridian-panel-title">
                  {t('meridian.overview.readyStandby', 'Ready Standby Accounts')}
                </h3>
                {standbyRows.length > 0 ? (
                  <span className="meridian-panel-count">{standbyRows.length}</span>
                ) : null}
              </div>

              {standbyRows.length === 0 ? (
                <p className="meridian-panel-empty">
                  {t('meridian.overview.allHealthy', 'All accounts healthy')}
                </p>
              ) : (
                <div className="meridian-bento-standby-grid">
                  {standbyRows.map((row) => {
                    const key = `${row.platformId}:${row.id}`;
                    const lowest = getLowestQuotaMetric(row);
                    const pct = Math.max(
                      0,
                      Math.min(100, lowest?.percentage ?? 0),
                    );
                    const isSwitching = switchingKey === key;
                    return (
                      <div key={key} className="meridian-bento-standby-card">
                        <div className="meridian-bento-standby-head">
                          <button
                            type="button"
                            className="meridian-bento-standby-name-btn"
                            onClick={() => onInspectAccount(row)}
                            title={row.displayName}
                          >
                            {row.displayName}
                          </button>
                          <MeridianStatusPill tone={row.statusTone} compact />
                        </div>

                        <div className="meridian-spotlight-bar-track">
                          <div
                            className="meridian-spotlight-bar-fill"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: getQuotaToneColor(pct),
                            }}
                          />
                        </div>

                        <div className="meridian-bento-standby-meta">
                          <span className="meridian-bento-standby-meta-text">
                            {lowest ? `${lowest.label} · ${lowest.valueText}` : '—'}
                            {lowest?.resetText && lowest.resetText !== '—'
                              ? ` · ${lowest.resetText}`
                              : ''}
                          </span>
                          {onSwitchAccount ? (
                            <button
                              type="button"
                              className="meridian-table-action-btn is-primary"
                              disabled={isSwitching}
                              onClick={() => void handleQuickSwitch(row)}
                            >
                              <Play size={11} aria-hidden="true" />
                              <span>{t('meridian.overview.switchNow', 'Switch Now')}</span>
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

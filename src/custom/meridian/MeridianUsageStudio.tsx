import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import { renderPlatformIcon } from '../../utils/platformMeta';
import type { MeridianProviderSummary } from './accountExplorerModel';
import { MeridianStatusPill } from './MeridianStatusPill';

interface MeridianUsageStudioProps {
  providerSummaries: MeridianProviderSummary[];
  onNavigate: (page: Page) => void;
  children: ReactNode;
}

export function MeridianUsageStudio({
  providerSummaries,
  onNavigate,
  children,
}: MeridianUsageStudioProps) {
  const { t } = useTranslation();

  const activeSummaries = providerSummaries.filter((item) => item.accountCount > 0);

  return (
    <div className="meridian-usage-studio">
      <div className="meridian-horizon-header">
        <div>
          <h2 className="meridian-horizon-title">{t('common.shared.quota.usage')}</h2>
          <p className="meridian-horizon-subtitle">{t('antigravityTokenUsage.tab')}</p>
        </div>
      </div>

      <div className="meridian-usage-grid">
        <section className="meridian-panel" aria-label={t('dashboard.stats.providers')}>
          <div className="meridian-panel-header">
            <h3 className="meridian-panel-title">
              {t('dashboard.stats.providers')}
            </h3>
          </div>
          {activeSummaries.length === 0 ? (
            <p className="meridian-panel-empty">{t('dashboard.noAccount')}</p>
          ) : (
            <div className="meridian-provider-health-list">
              {activeSummaries.map((summary) => (
                <button
                  key={summary.platformId}
                  type="button"
                  className="meridian-provider-health-row"
                  onClick={() => onNavigate(summary.targetPage)}
                >
                  <span className="meridian-provider-health-icon" aria-hidden="true">
                    {renderPlatformIcon(summary.platformId, 16)}
                  </span>
                  <span className="meridian-provider-health-main">
                    <span className="meridian-provider-health-name">{summary.label}</span>
                    <span className="meridian-provider-health-meta">
                      {summary.activeAccountName ?? '—'}
                    </span>
                  </span>
                  <span className="meridian-provider-health-right">
                    <span className="meridian-provider-health-quota">
                      {summary.activePrimaryText ?? '—'}
                    </span>
                    <MeridianStatusPill tone={summary.statusTone} compact />
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="meridian-panel">
          <div className="meridian-panel-header">
            <h3 className="meridian-panel-title">{t('dashboard.noData')}</h3>
          </div>
          <p className="meridian-panel-empty">{t('dashboard.panels.emptyDesc')}</p>
        </section>
      </div>

      <div className="meridian-legacy-embed">{children}</div>
    </div>
  );
}

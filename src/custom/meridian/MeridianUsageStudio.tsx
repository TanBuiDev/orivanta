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
      {activeSummaries.length > 0 ? (
        <div
          className="meridian-usage-strip"
          role="region"
          aria-label={t('dashboard.stats.providers')}
        >
          {activeSummaries.map((summary) => (
            <button
              key={summary.platformId}
              type="button"
              className="meridian-usage-strip-chip"
              onClick={() => onNavigate(summary.targetPage)}
            >
              <span className="meridian-provider-health-icon" aria-hidden="true">
                {renderPlatformIcon(summary.platformId, 15)}
              </span>
              <span className="meridian-usage-strip-name">{summary.label}</span>
              <span className="meridian-usage-strip-quota">
                {summary.activePrimaryText ?? '—'}
              </span>
              <MeridianStatusPill tone={summary.statusTone} compact />
            </button>
          ))}
        </div>
      ) : (
        <div className="meridian-empty-panel">
          <p className="meridian-panel-empty">{t('dashboard.noAccount')}</p>
        </div>
      )}

      <div className="meridian-legacy-embed">{children}</div>
    </div>
  );
}

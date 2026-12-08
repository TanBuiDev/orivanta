import type { KeyboardEvent } from 'react';
import { Play, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { MeridianAccountRow } from './accountExplorerModel';
import { MeridianStatusPill } from './MeridianStatusPill';

interface MeridianDataTableProps {
  rows: MeridianAccountRow[];
  selectedRowKey: string | null;
  onSelectRow: (row: MeridianAccountRow) => void;
  onSwitchRow?: (row: MeridianAccountRow) => void;
  onRefreshRow?: (row: MeridianAccountRow) => void;
  switchingRowKey?: string | null;
  refreshingRowKey?: string | null;
  emptyMessage: string;
}

function getQuotaBarColor(pct: number): string {
  if (pct <= 20) return 'var(--meridian-danger, #ef4444)';
  if (pct <= 50) return 'var(--meridian-warning, #f59e0b)';
  return 'var(--meridian-success, #22c55e)';
}

function formatLastUsed(timestamp: number | null): string {
  if (!timestamp) {
    return '—';
  }
  const ms = timestamp > 10_000_000_000 ? timestamp : timestamp * 1000;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleDateString();
}

export function MeridianDataTable({
  rows,
  selectedRowKey,
  onSelectRow,
  onSwitchRow,
  onRefreshRow,
  switchingRowKey,
  refreshingRowKey,
  emptyMessage,
}: MeridianDataTableProps) {
  const { t } = useTranslation();

  if (rows.length === 0) {
    return (
      <div className="meridian-table-empty" role="status">
        {emptyMessage}
      </div>
    );
  }

  const handleRowKeyDown = (index: number, event: KeyboardEvent<HTMLTableRowElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectRow(rows[index]);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const nextIndex =
        event.key === 'ArrowDown'
          ? Math.min(rows.length - 1, index + 1)
          : Math.max(0, index - 1);
      const tableBody = event.currentTarget.parentElement;
      const nextRow = tableBody?.children.item(nextIndex) as HTMLElement | null;
      nextRow?.focus();
    }
  };

  return (
    <div className="meridian-table-scroll">
      <table className="meridian-data-table">
        <thead>
          <tr>
            <th>{t('accounts.columns.email')}</th>
            <th>{t('common.shared.columns.plan')}</th>
            <th>{t('accounts.columns.quota')}</th>
            <th>{t('codex.quota.reset')}</th>
            <th>{t('common.status')}</th>
            <th>{t('accounts.columns.lastUsed')}</th>
            {(onSwitchRow || onRefreshRow) ? (
              <th>{t('accounts.columns.actions')}</th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const rowKey = `${row.platformId}:${row.id}`;
            const isSelected = selectedRowKey === rowKey;
            const isSwitching = switchingRowKey === rowKey;
            const isRefreshing = refreshingRowKey === rowKey;
            const quotaModeLabel = row.primaryMetric
              ? row.primaryMetric.mode === 'used'
                ? t('apiKeyFun.usage.used')
                : t('apiKeyFun.usage.remaining')
              : null;
            const pct = row.primaryMetric
              ? Math.max(0, Math.min(100, row.primaryMetric.percentage))
              : 0;

            return (
              <tr
                key={rowKey}
                tabIndex={0}
                aria-selected={isSelected}
                className={`meridian-data-row${isSelected ? ' is-selected' : ''}`}
                onClick={() => onSelectRow(row)}
                onKeyDown={(event) => handleRowKeyDown(index, event)}
              >
                <td>
                  <div className="meridian-cell-account">
                    <span className="meridian-cell-name">{row.displayName}</span>
                    {row.isCurrent ? (
                      <span className="meridian-current-badge">
                        {t('accounts.status.current')}
                      </span>
                    ) : null}
                  </div>
                </td>
                <td>
                  <span className="meridian-cell-plan">{row.planLabel}</span>
                </td>
                <td>
                  {row.primaryMetric ? (
                    <div className="meridian-cell-quota">
                      <span className="meridian-cell-quota-val">
                        {row.primaryMetric.valueText}
                      </span>
                      <div className="meridian-cell-quota-track">
                        <div
                          className="meridian-cell-quota-fill"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: getQuotaBarColor(pct),
                          }}
                        />
                      </div>
                      <span className="meridian-cell-quota-mode">
                        {row.primaryMetric.label} · {quotaModeLabel}
                      </span>
                    </div>
                  ) : (
                    <span className="meridian-cell-muted">—</span>
                  )}
                </td>
                <td>
                  <span className="meridian-cell-muted">
                    {row.primaryMetric?.resetText || '—'}
                  </span>
                </td>
                <td>
                  <MeridianStatusPill tone={row.statusTone} compact />
                </td>
                <td>
                  <span className="meridian-cell-muted">{formatLastUsed(row.lastUsedAt)}</span>
                </td>
                {(onSwitchRow || onRefreshRow) ? (
                  <td onClick={(event) => event.stopPropagation()}>
                    <div className="meridian-table-actions">
                      {onSwitchRow ? (
                        <button
                          type="button"
                          className={`meridian-table-action-btn${row.isCurrent ? ' is-current' : ' is-primary'}`}
                          disabled={row.isCurrent || isSwitching}
                          onClick={() => onSwitchRow(row)}
                        >
                          <Play size={12} aria-hidden="true" />
                          <span>
                            {row.isCurrent
                              ? t('accounts.status.current')
                              : t('meridian.accounts.switchAccount', 'Switch')}
                          </span>
                        </button>
                      ) : null}
                      {onRefreshRow ? (
                        <button
                          type="button"
                          className="meridian-table-action-btn"
                          disabled={isRefreshing}
                          onClick={() => onRefreshRow(row)}
                          title={t('common.refresh')}
                        >
                          <RefreshCw
                            size={12}
                            className={isRefreshing ? 'spin' : undefined}
                            aria-hidden="true"
                          />
                          <span>{t('common.refresh')}</span>
                        </button>
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { MeridianAccountRow } from './accountExplorerModel';
import { meridianKey } from './meridianI18n';
import { MeridianStatusPill } from './MeridianStatusPill';

interface MeridianDataTableProps {
  rows: MeridianAccountRow[];
  selectedRowKey: string | null;
  onSelectRow: (row: MeridianAccountRow) => void;
  emptyMessage: string;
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
            <th>{t(meridianKey('explorer.colAccount'))}</th>
            <th>{t(meridianKey('explorer.colPlan'))}</th>
            <th>{t(meridianKey('explorer.colPrimaryQuota'))}</th>
            <th>{t(meridianKey('explorer.colReset'))}</th>
            <th>{t(meridianKey('explorer.colStatus'))}</th>
            <th>{t(meridianKey('explorer.colLastUsed'))}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const rowKey = `${row.platformId}:${row.id}`;
            const isSelected = selectedRowKey === rowKey;
            const quotaModeLabel = row.primaryMetric
              ? row.primaryMetric.mode === 'used'
                ? t(meridianKey('explorer.usedLabel'))
                : t(meridianKey('explorer.remainingLabel'))
              : null;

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
                        {t(meridianKey('explorer.currentBadge'))}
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
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

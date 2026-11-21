import { useMemo, useRef, useState, type ReactNode } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  filterAndSortMeridianAccountRows,
  type MeridianAccountRow,
  type MeridianExplorerFilter,
  type MeridianExplorerSort,
} from './accountExplorerModel';
import { MeridianDataTable } from './MeridianDataTable';

interface MeridianAccountExplorerProps {
  providerLabel: string;
  rows: MeridianAccountRow[];
  selectedRowKey: string | null;
  onSelectAccount: (row: MeridianAccountRow) => void;
  onRefreshProvider: () => void;
  children: ReactNode;
}

export function MeridianAccountExplorer({
  providerLabel,
  rows,
  selectedRowKey,
  onSelectAccount,
  onRefreshProvider,
  children,
}: MeridianAccountExplorerProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MeridianExplorerFilter>('all');
  const [sortBy, setSortBy] = useState<MeridianExplorerSort>('current');
  const [viewMode, setViewMode] = useState<'split' | 'table' | 'classic'>('split');
  const [refreshing, setRefreshing] = useState(false);
  const controllerRef = useRef<HTMLDivElement | null>(null);

  const filteredRows = useMemo(
    () => filterAndSortMeridianAccountRows(rows, { query, filter, sortBy }),
    [filter, query, rows, sortBy],
  );

  const handleRefreshClick = async () => {
    setRefreshing(true);
    try {
      await Promise.resolve(onRefreshProvider());
    } finally {
      setRefreshing(false);
    }
  };

  const emptyMessage =
    rows.length === 0 ? t('dashboard.noAccount') : t('dashboard.noData');

  return (
    <div className="meridian-explorer">
      <div className="meridian-explorer-header">
        <div className="meridian-explorer-title-wrap">
          <h2 className="meridian-explorer-title">
            {providerLabel} · {t('nav.accounts')}
          </h2>
          <span className="meridian-explorer-count">{rows.length}</span>
        </div>

        <div className="meridian-view-segmented" role="group" aria-label={t('nav.accounts')}>
          <button
            type="button"
            className={`meridian-seg-btn${viewMode === 'split' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'split'}
            onClick={() => setViewMode('split')}
          >
            {t('dashboard.summary.label')}
          </button>
          <button
            type="button"
            className={`meridian-seg-btn${viewMode === 'table' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'table'}
            onClick={() => setViewMode('table')}
          >
            {t('codex.proxy.workspace.accounts')}
          </button>
          <button
            type="button"
            className={`meridian-seg-btn${viewMode === 'classic' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'classic'}
            onClick={() => setViewMode('classic')}
          >
            {t('accounts.columns.actions')}
          </button>
        </div>
      </div>

      {viewMode !== 'classic' ? (
        <div className="meridian-panel meridian-explorer-panel">
          <div className="meridian-explorer-toolbar">
            <div className="meridian-search-field">
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                className="meridian-search-input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('accounts.search')}
                aria-label={t('accounts.search')}
              />
            </div>

            <div className="meridian-filter-chips" role="group">
              {(
                [
                  ['all', 'accounts.filters.all'],
                  ['active', 'accounts.status.current'],
                  ['attention', 'codex.resetHistory.legacyReasonQuota'],
                  ['ready', 'instances.status.ready'],
                ] as const
              ).map(([value, key]) => (
                <button
                  key={value}
                  type="button"
                  className={`meridian-filter-chip${filter === value ? ' is-active' : ''}`}
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {t(key)}
                </button>
              ))}
            </div>

            <div className="meridian-explorer-toolbar-right">
              <select
                className="meridian-sort-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as MeridianExplorerSort)}
                aria-label={t('accounts.status.current')}
              >
                <option value="current">{t('accounts.status.current')}</option>
                <option value="quota">{t('accounts.columns.quota')}</option>
                <option value="lastUsed">{t('accounts.columns.lastUsed')}</option>
                <option value="name">{t('accounts.columns.email')}</option>
              </select>

              <button
                type="button"
                className="meridian-ctx-btn"
                onClick={() => void handleRefreshClick()}
                disabled={refreshing}
                title={t('common.refresh')}
              >
                <RefreshCw size={13} className={refreshing ? 'spin' : undefined} aria-hidden="true" />
                <span>{t('common.refresh')}</span>
              </button>
            </div>
          </div>

          <MeridianDataTable
            rows={filteredRows}
            selectedRowKey={selectedRowKey}
            onSelectRow={onSelectAccount}
            emptyMessage={emptyMessage}
          />
        </div>
      ) : null}

      {viewMode !== 'table' ? (
        <div ref={controllerRef} data-meridian-controller-surface="true" className="meridian-legacy-embed">
          {children}
        </div>
      ) : null}
    </div>
  );
}

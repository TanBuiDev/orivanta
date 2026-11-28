import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Plus, RefreshCw, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  filterAndSortMeridianAccountRows,
  type MeridianAccountRow,
  type MeridianExplorerFilter,
  type MeridianExplorerSort,
} from './accountExplorerModel';
import { MeridianDataTable } from './MeridianDataTable';

export const MERIDIAN_OPEN_CONTROLLER_SURFACE_EVENT = 'meridian:open-controller-surface';
export const MERIDIAN_OPEN_ADD_ACCOUNT_EVENT = 'meridian:open-add-account';

interface MeridianAccountExplorerProps {
  providerLabel: string;
  rows: MeridianAccountRow[];
  selectedRowKey: string | null;
  onSelectAccount: (row: MeridianAccountRow) => void;
  onRefreshProvider: () => void;
  onSwitchAccount?: (row: MeridianAccountRow) => Promise<void> | void;
  onRefreshAccount?: (row: MeridianAccountRow) => Promise<void> | void;
  children: ReactNode;
}

export function MeridianAccountExplorer({
  providerLabel,
  rows,
  selectedRowKey,
  onSelectAccount,
  onRefreshProvider,
  onSwitchAccount,
  onRefreshAccount,
  children,
}: MeridianAccountExplorerProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MeridianExplorerFilter>('all');
  const [sortBy, setSortBy] = useState<MeridianExplorerSort>('current');
  const [viewMode, setViewMode] = useState<'explorer' | 'controller'>('explorer');
  const [refreshing, setRefreshing] = useState(false);
  const [switchingRowKey, setSwitchingRowKey] = useState<string | null>(null);
  const [refreshingRowKey, setRefreshingRowKey] = useState<string | null>(null);
  const controllerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOpenController = () => {
      setViewMode('controller');
      window.requestAnimationFrame(() => {
        controllerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    };
    window.addEventListener(MERIDIAN_OPEN_CONTROLLER_SURFACE_EVENT, handleOpenController);
    return () => {
      window.removeEventListener(MERIDIAN_OPEN_CONTROLLER_SURFACE_EVENT, handleOpenController);
    };
  }, []);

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

  const handleAddAccountClick = () => {
    window.dispatchEvent(new CustomEvent(MERIDIAN_OPEN_ADD_ACCOUNT_EVENT));
    // Fallback for platforms that rely on legacy toolbar primary button inside controller
    const isAntigravity = rows.some((r) => r.platformId === 'antigravity');
    if (!isAntigravity) {
      setViewMode('controller');
      window.requestAnimationFrame(() => {
        const btn = controllerRef.current?.querySelector<HTMLButtonElement>('.toolbar-right .btn-primary');
        btn?.click();
      });
    }
  };

  const handleSwitchRow = async (row: MeridianAccountRow) => {
    if (!onSwitchAccount) return;
    const key = `${row.platformId}:${row.id}`;
    setSwitchingRowKey(key);
    try {
      await Promise.resolve(onSwitchAccount(row));
    } finally {
      setSwitchingRowKey(null);
    }
  };

  const handleRefreshRow = async (row: MeridianAccountRow) => {
    if (!onRefreshAccount) return;
    const key = `${row.platformId}:${row.id}`;
    setRefreshingRowKey(key);
    try {
      await Promise.resolve(onRefreshAccount(row));
    } finally {
      setRefreshingRowKey(null);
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

        <div className="meridian-explorer-header-actions">
          <button
            type="button"
            className="meridian-btn-primary meridian-btn-sm"
            onClick={handleAddAccountClick}
          >
            <Plus size={14} aria-hidden="true" />
            <span>{t('accounts.addAccount')}</span>
          </button>

          <div className="meridian-view-segmented" role="group" aria-label={t('nav.accounts')}>
            <button
              type="button"
              className={`meridian-seg-btn${viewMode === 'explorer' ? ' is-active' : ''}`}
              aria-pressed={viewMode === 'explorer'}
              onClick={() => setViewMode('explorer')}
            >
              {t('meridian.accounts.compactList', 'Compact List')}
            </button>
            <button
              type="button"
              className={`meridian-seg-btn${viewMode === 'controller' ? ' is-active' : ''}`}
              aria-pressed={viewMode === 'controller'}
              onClick={() => setViewMode('controller')}
            >
              {t('meridian.accounts.fullManager', 'Full Manager')}
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'explorer' ? (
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
            onSwitchRow={onSwitchAccount ? (row) => void handleSwitchRow(row) : undefined}
            onRefreshRow={onRefreshAccount ? (row) => void handleRefreshRow(row) : undefined}
            switchingRowKey={switchingRowKey}
            refreshingRowKey={refreshingRowKey}
            emptyMessage={emptyMessage}
          />

          {rows.length === 0 ? (
            <div className="meridian-empty-actions">
              <button
                type="button"
                className="meridian-btn-primary"
                onClick={handleAddAccountClick}
              >
                <Plus size={14} aria-hidden="true" />
                <span>{t('accounts.addAccount')}</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <div
        ref={controllerRef}
        data-meridian-controller-surface="true"
        className="meridian-legacy-embed"
        hidden={viewMode === 'explorer'}
      >
        {children}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  FileText,
  Layers,
  Moon,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';
import { renderPlatformIcon } from '../../utils/platformMeta';
import {
  MERIDIAN_WORKSPACES,
  type MeridianProviderEntry,
  type MeridianWorkspaceId,
} from './navigationAdapter';
import type { MeridianResolvedTheme } from './useMeridianUIState';

interface MeridianCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  providerEntries: MeridianProviderEntry[];
  disabledPlatformIds?: PlatformId[];
  sponsorEntryVisible: boolean;
  resolvedTheme: MeridianResolvedTheme;
  currentLanguage: string;
  onSelectWorkspace: (workspace: MeridianWorkspaceId) => void;
  onSelectPage: (page: Page) => void;
  onRefreshActiveView: () => void;
  onToggleTheme: () => void;
  onSelectLanguage: (language: 'vi' | 'en') => void;
  onOpenPlatformLayout: () => void;
  onOpenLogViewer: () => void;
}

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  keywords: string;
  icon: ReactNode;
  onRun: () => void;
}

export function MeridianCommandPalette({
  open,
  onClose,
  providerEntries,
  disabledPlatformIds,
  sponsorEntryVisible,
  resolvedTheme,
  currentLanguage,
  onSelectWorkspace,
  onSelectPage,
  onRefreshActiveView,
  onToggleTheme,
  onSelectLanguage,
  onOpenPlatformLayout,
  onOpenLogViewer,
}: MeridianCommandPaletteProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setQuery('');
      setActiveIndex(0);
      const raf = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }
    const previous = previousFocusRef.current;
    previousFocusRef.current = null;
    if (previous && document.contains(previous)) {
      previous.focus();
    }
    return undefined;
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const groupWorkspaces = t('dashboard.summary.label');
    const groupProviders = t('dashboard.stats.providers');
    const groupTools = t('codex.requestDiagnostics.toolsBytes');
    const groupActions = t('accounts.columns.actions');

    const list: PaletteItem[] = [];

    for (const workspace of MERIDIAN_WORKSPACES) {
      list.push({
        id: `ws:${workspace.id}`,
        group: groupWorkspaces,
        label: t(workspace.labelKey),
        keywords: `${workspace.id} ${t(workspace.subtitleKey)}`,
        icon: <Layers size={15} aria-hidden="true" />,
        onRun: () => onSelectWorkspace(workspace.id),
      });
    }

    const disabledSet = new Set<PlatformId>(disabledPlatformIds ?? []);
    const agEnabled = !disabledSet.has('antigravity');
    const codexApiEnabled = !disabledSet.has('codex') && !disabledSet.has('codex_api_service');

    for (const entry of providerEntries) {
      if (entry.disabled) {
        continue;
      }
      list.push({
        id: `provider:${entry.id}`,
        group: groupProviders,
        label: entry.label,
        keywords: `${entry.platformIds.join(' ')} ${entry.targetPage}`,
        icon: renderPlatformIcon(entry.targetPlatformId, 15),
        onRun: () => onSelectPage(entry.targetPage),
      });
    }

    const toolEntries: Array<{ id: string; page: Page; label: string }> = [
      ...(agEnabled
        ? [{ id: 'ag-usage', page: 'antigravity-usage' as Page, label: t('antigravityTokenUsage.tab') }]
        : []),
      ...(codexApiEnabled
        ? [{ id: 'codex-api', page: 'codex-api-service' as Page, label: t('codex.apiService.navTitle') }]
        : []),
      { id: '2fa', page: '2fa', label: t('nav.2faManager') },
      ...(agEnabled
        ? [
            { id: 'wakeup', page: 'wakeup' as Page, label: t('wakeup.title') },
            { id: 'verification', page: 'verification' as Page, label: t('wakeup.verification.title') },
            { id: 'instances', page: 'instances' as Page, label: t('instances.title') },
          ]
        : []),
      ...(sponsorEntryVisible
        ? [{ id: 'api-relay', page: 'api-relay' as Page, label: t('nav.apiRelay') }]
        : []),
      { id: 'manual', page: 'manual', label: t('nav.manual') },
    ];

    for (const tool of toolEntries) {
      list.push({
        id: `tool:${tool.id}`,
        group: groupTools,
        label: tool.label,
        keywords: tool.page,
        icon: <Layers size={15} aria-hidden="true" />,
        onRun: () => onSelectPage(tool.page),
      });
    }

    list.push(
      {
        id: 'action:refresh',
        group: groupActions,
        label: t('common.refresh'),
        keywords: 'refresh reload sync',
        icon: <RefreshCw size={15} aria-hidden="true" />,
        onRun: onRefreshActiveView,
      },
      {
        id: 'action:theme',
        group: groupActions,
        label:
          resolvedTheme === 'dark'
            ? t('settings.general.themeLight')
            : t('settings.general.themeDark'),
        keywords: 'theme light dark appearance',
        icon: resolvedTheme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />,
        onRun: onToggleTheme,
      },
      {
        id: 'action:language',
        group: groupActions,
        label: currentLanguage === 'vi' ? 'English (EN)' : 'Tiếng Việt (VI)',
        keywords: 'language vi en english vietnamese',
        icon: <Layers size={15} aria-hidden="true" />,
        onRun: () => onSelectLanguage(currentLanguage === 'vi' ? 'en' : 'vi'),
      },
      {
        id: 'action:layout',
        group: groupActions,
        label: t('platformLayout.title'),
        keywords: 'platform layout order group',
        icon: <SlidersHorizontal size={15} aria-hidden="true" />,
        onRun: onOpenPlatformLayout,
      },
      {
        id: 'action:logs',
        group: groupActions,
        label: t('nav.logs'),
        keywords: 'logs viewer',
        icon: <FileText size={15} aria-hidden="true" />,
        onRun: onOpenLogViewer,
      },
    );

    return list;
  }, [
    currentLanguage,
    disabledPlatformIds,
    onOpenLogViewer,
    onOpenPlatformLayout,
    onRefreshActiveView,
    onSelectLanguage,
    onSelectPage,
    onSelectWorkspace,
    onToggleTheme,
    providerEntries,
    resolvedTheme,
    sponsorEntryVisible,
    t,
  ]);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return items;
    }
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(trimmed) ||
        item.group.toLowerCase().includes(trimmed) ||
        item.keywords.toLowerCase().includes(trimmed),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) {
    return null;
  }

  const runItem = (item: PaletteItem | undefined) => {
    if (!item) {
      return;
    }
    onClose();
    item.onRun();
  };

  return (
    <div
      className="meridian-palette-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="meridian-palette"
        role="dialog"
        aria-modal="true"
        aria-label={t('common.search')}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onClose();
          } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((prev) =>
              filteredItems.length === 0 ? 0 : (prev + 1) % filteredItems.length,
            );
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((prev) =>
              filteredItems.length === 0
                ? 0
                : (prev - 1 + filteredItems.length) % filteredItems.length,
            );
          } else if (event.key === 'Enter') {
            event.preventDefault();
            runItem(filteredItems[activeIndex]);
          }
        }}
      >
        <div className="meridian-palette-input-row">
          <Search size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="meridian-palette-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('accounts.search')}
          />
        </div>

        <div className="meridian-palette-list" role="listbox">
          {filteredItems.length === 0 ? (
            <div className="meridian-palette-empty">
              {t('dashboard.noData')}
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const selected = index === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`meridian-palette-item${selected ? ' is-selected' : ''}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => runItem(item)}
                >
                  <span className="meridian-palette-item-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="meridian-palette-item-label">{item.label}</span>
                  <span className="meridian-palette-item-group">{item.group}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="meridian-palette-footer">
          <span>Enter</span>
          <span>Esc · {t('common.close')}</span>
        </div>
      </div>
    </div>
  );
}

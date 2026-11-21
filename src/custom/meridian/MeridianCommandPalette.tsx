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
import { renderPlatformIcon } from '../../utils/platformMeta';
import { meridianKey } from './meridianI18n';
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
    const groupWorkspaces = t(meridianKey('commandPalette.groupWorkspaces'));
    const groupProviders = t(meridianKey('commandPalette.groupProviders'));
    const groupTools = t(meridianKey('commandPalette.groupTools'));
    const groupActions = t(meridianKey('commandPalette.groupActions'));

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

    for (const entry of providerEntries) {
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
      { id: 'ag-usage', page: 'antigravity-usage', label: t(meridianKey('subNav.antigravityUsage')) },
      { id: 'codex-api', page: 'codex-api-service', label: t(meridianKey('tools.codexApiService')) },
      { id: '2fa', page: '2fa', label: t(meridianKey('tools.twoFactor')) },
      { id: 'wakeup', page: 'wakeup', label: t(meridianKey('tools.wakeup')) },
      { id: 'verification', page: 'verification', label: t(meridianKey('tools.verification')) },
      { id: 'instances', page: 'instances', label: t(meridianKey('tools.instances')) },
      ...(sponsorEntryVisible
        ? [{ id: 'api-relay', page: 'api-relay' as Page, label: t(meridianKey('tools.apiRelay')) }]
        : []),
      { id: 'manual', page: 'manual', label: t(meridianKey('tools.manual')) },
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
        label: t(meridianKey('context.refresh')),
        keywords: 'refresh reload sync',
        icon: <RefreshCw size={15} aria-hidden="true" />,
        onRun: onRefreshActiveView,
      },
      {
        id: 'action:theme',
        group: groupActions,
        label:
          resolvedTheme === 'dark'
            ? t(meridianKey('topHub.themeLight'))
            : t(meridianKey('topHub.themeDark')),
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
        label: t(meridianKey('topHub.platformLayout')),
        keywords: 'platform layout order group',
        icon: <SlidersHorizontal size={15} aria-hidden="true" />,
        onRun: onOpenPlatformLayout,
      },
      {
        id: 'action:logs',
        group: groupActions,
        label: t(meridianKey('topHub.logs')),
        keywords: 'logs viewer',
        icon: <FileText size={15} aria-hidden="true" />,
        onRun: onOpenLogViewer,
      },
    );

    return list;
  }, [
    currentLanguage,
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
        aria-label={t(meridianKey('topHub.search'))}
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
            placeholder={t(meridianKey('commandPalette.placeholder'))}
          />
        </div>

        <div className="meridian-palette-list" role="listbox">
          {filteredItems.length === 0 ? (
            <div className="meridian-palette-empty">
              {t(meridianKey('commandPalette.empty'))}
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
          <span>{t(meridianKey('commandPalette.navigateHint'))}</span>
          <span>{t(meridianKey('commandPalette.closeHint'))}</span>
        </div>
      </div>
    </div>
  );
}

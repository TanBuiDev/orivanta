import { useState, type ReactNode } from 'react';
import {
  AlarmClock,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  Layers,
  Plug,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';

interface MeridianUtilityDeskProps {
  activePage: Page;
  sponsorEntryVisible: boolean;
  disabledPlatformIds?: PlatformId[];
  onNavigate: (page: Page) => void;
  onOpenLogViewer: () => void;
  children: ReactNode;
}

interface UtilityTileSpec {
  id: string;
  page?: Page;
  onClick?: () => void;
  titleKey: string;
  descKey: string;
  icon: ReactNode;
  disabled?: boolean;
}

export function MeridianUtilityDesk({
  activePage,
  sponsorEntryVisible,
  disabledPlatformIds,
  onNavigate,
  onOpenLogViewer,
  children,
}: MeridianUtilityDeskProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const disabledSet = new Set<PlatformId>(disabledPlatformIds ?? []);
  const agEnabled = !disabledSet.has('antigravity');
  const codexApiEnabled = !disabledSet.has('codex') && !disabledSet.has('codex_api_service');

  const rawGroups: Array<{ id: string; titleKey: string; tiles: UtilityTileSpec[] }> = [
    {
      id: 'security',
      titleKey: 'nav.2faManager',
      tiles: [
        {
          id: '2fa',
          page: '2fa',
          titleKey: 'nav.2faManager',
          descKey: 'twoFactorAuth.pageTitle',
          icon: <ShieldCheck size={16} aria-hidden="true" />,
        },
        ...(agEnabled
          ? [
              {
                id: 'verification',
                page: 'verification' as Page,
                titleKey: 'wakeup.verification.title',
                descKey: 'wakeup.verification.title',
                icon: <Sparkles size={16} aria-hidden="true" />,
              },
            ]
          : []),
      ],
    },
    {
      id: 'automation',
      titleKey: 'nav.wakeup',
      tiles: agEnabled
        ? [
            {
              id: 'wakeup',
              page: 'wakeup',
              titleKey: 'wakeup.title',
              descKey: 'nav.wakeup',
              icon: <AlarmClock size={16} aria-hidden="true" />,
            },
            {
              id: 'instances',
              page: 'instances',
              titleKey: 'instances.title',
              descKey: 'nav.instances',
              icon: <Layers size={16} aria-hidden="true" />,
            },
          ]
        : [],
    },
    {
      id: 'api',
      titleKey: 'codex.apiService.navTitle',
      tiles: [
        ...(codexApiEnabled
          ? [
              {
                id: 'codex-api',
                page: 'codex-api-service' as Page,
                titleKey: 'codex.apiService.navTitle',
                descKey: 'codex.apiService.navTitle',
                icon: <Server size={16} aria-hidden="true" />,
              },
            ]
          : []),
        {
          id: 'api-relay',
          page: 'api-relay',
          titleKey: 'nav.apiRelay',
          descKey: sponsorEntryVisible
            ? 'dashboard.apiRelay.localConfigDesc'
            : 'platformLayout.apiRelayTrayDisabled',
          icon: <Plug size={16} aria-hidden="true" />,
          disabled: !sponsorEntryVisible,
        },
      ],
    },
    {
      id: 'docs',
      titleKey: 'nav.manual',
      tiles: [
        {
          id: 'manual',
          page: 'manual',
          titleKey: 'nav.manual',
          descKey: 'nav.manual',
          icon: <BookOpen size={16} aria-hidden="true" />,
        },
        {
          id: 'logs',
          onClick: onOpenLogViewer,
          titleKey: 'nav.logs',
          descKey: 'nav.logs',
          icon: <FileText size={16} aria-hidden="true" />,
        },
      ],
    },
  ];
  const groups = rawGroups.filter((group) => group.tiles.length > 0);

  const allTiles = groups.flatMap((group) => group.tiles);
  const activeTile = allTiles.find((tile) => tile.page === activePage);

  return (
    <div className="meridian-utility-desk">
      <div className="meridian-utility-compact-bar">
        <div className="meridian-utility-compact-info">
          <span className="meridian-utility-compact-title">
            {activeTile ? t(activeTile.titleKey) : t('codex.requestDiagnostics.toolsBytes')}
          </span>
        </div>
        <button
          type="button"
          className="meridian-ctx-btn"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <span>{t('codex.requestDiagnostics.toolsBytes')}</span>
          {expanded ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
        </button>
      </div>

      {expanded ? (
        <div className="meridian-utility-groups">
          {groups.map((group) => (
            <section key={group.id} className="meridian-utility-group">
              <h3 className="meridian-utility-group-title">{t(group.titleKey)}</h3>
              <div className="meridian-utility-tiles">
                {group.tiles.map((tile) => {
                  const isActive = tile.page != null && activePage === tile.page;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      className={`meridian-utility-tile${isActive ? ' is-active' : ''}`}
                      disabled={tile.disabled}
                      onClick={() => {
                        if (tile.onClick) {
                          tile.onClick();
                        } else if (tile.page) {
                          onNavigate(tile.page);
                        }
                      }}
                    >
                      <div className="meridian-utility-tile-head">
                        <span className="meridian-utility-tile-icon">{tile.icon}</span>
                        <span className="meridian-utility-tile-title">{t(tile.titleKey)}</span>
                        {isActive ? (
                          <span className="meridian-current-badge">
                            {t('accounts.status.current')}
                          </span>
                        ) : null}
                      </div>
                      <p className="meridian-utility-tile-desc">{t(tile.descKey)}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : null}

      <div className="meridian-legacy-embed">{children}</div>
    </div>
  );
}

import type { ReactNode } from 'react';
import {
  AlarmClock,
  BookOpen,
  FileText,
  Layers,
  Plug,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import { meridianKey } from './meridianI18n';

interface MeridianUtilityDeskProps {
  activePage: Page;
  sponsorEntryVisible: boolean;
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
  onNavigate,
  onOpenLogViewer,
  children,
}: MeridianUtilityDeskProps) {
  const { t } = useTranslation();

  const groups: Array<{ id: string; titleKey: string; tiles: UtilityTileSpec[] }> = [
    {
      id: 'security',
      titleKey: meridianKey('utilityDesk.groupSecurity'),
      tiles: [
        {
          id: '2fa',
          page: '2fa',
          titleKey: meridianKey('tools.twoFactor'),
          descKey: meridianKey('utilityDesk.twoFactorDesc'),
          icon: <ShieldCheck size={16} aria-hidden="true" />,
        },
        {
          id: 'verification',
          page: 'verification',
          titleKey: meridianKey('tools.verification'),
          descKey: meridianKey('utilityDesk.verificationDesc'),
          icon: <Sparkles size={16} aria-hidden="true" />,
        },
      ],
    },
    {
      id: 'automation',
      titleKey: meridianKey('utilityDesk.groupAutomation'),
      tiles: [
        {
          id: 'wakeup',
          page: 'wakeup',
          titleKey: meridianKey('tools.wakeup'),
          descKey: meridianKey('utilityDesk.wakeupDesc'),
          icon: <AlarmClock size={16} aria-hidden="true" />,
        },
        {
          id: 'instances',
          page: 'instances',
          titleKey: meridianKey('tools.instances'),
          descKey: meridianKey('utilityDesk.instancesDesc'),
          icon: <Layers size={16} aria-hidden="true" />,
        },
      ],
    },
    {
      id: 'api',
      titleKey: meridianKey('utilityDesk.groupApi'),
      tiles: [
        {
          id: 'codex-api',
          page: 'codex-api-service',
          titleKey: meridianKey('tools.codexApiService'),
          descKey: meridianKey('utilityDesk.codexApiDesc'),
          icon: <Server size={16} aria-hidden="true" />,
        },
        {
          id: 'api-relay',
          page: 'api-relay',
          titleKey: meridianKey('tools.apiRelay'),
          descKey: sponsorEntryVisible
            ? meridianKey('utilityDesk.apiRelayDesc')
            : meridianKey('utilityDesk.apiRelayDisabledDesc'),
          icon: <Plug size={16} aria-hidden="true" />,
          disabled: !sponsorEntryVisible,
        },
      ],
    },
    {
      id: 'docs',
      titleKey: meridianKey('utilityDesk.groupDocs'),
      tiles: [
        {
          id: 'manual',
          page: 'manual',
          titleKey: meridianKey('tools.manual'),
          descKey: meridianKey('utilityDesk.manualDesc'),
          icon: <BookOpen size={16} aria-hidden="true" />,
        },
        {
          id: 'logs',
          onClick: onOpenLogViewer,
          titleKey: meridianKey('topHub.logs'),
          descKey: meridianKey('utilityDesk.logsDesc'),
          icon: <FileText size={16} aria-hidden="true" />,
        },
      ],
    },
  ];

  return (
    <div className="meridian-utility-desk">
      <div className="meridian-horizon-header">
        <div>
          <h2 className="meridian-horizon-title">{t(meridianKey('utilityDesk.title'))}</h2>
          <p className="meridian-horizon-subtitle">{t(meridianKey('utilityDesk.subtitle'))}</p>
        </div>
      </div>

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
                          {t(meridianKey('utilityDesk.activeToolBadge'))}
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

      <div className="meridian-legacy-embed">{children}</div>
    </div>
  );
}

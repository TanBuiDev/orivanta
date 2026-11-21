import { useEffect, useRef, useState } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Page } from '../../types/navigation';
import type { PlatformId } from '../../types/platform';
import { renderPlatformIcon } from '../../utils/platformMeta';
import { meridianKey } from './meridianI18n';
import type { MeridianProviderEntry } from './navigationAdapter';

interface MeridianProviderSwitcherProps {
  primaryEntries: MeridianProviderEntry[];
  overflowEntries: MeridianProviderEntry[];
  activePlatformId: PlatformId | null;
  onSelectPage: (page: Page) => void;
  onOpenPlatformLayout: () => void;
}

export function MeridianProviderSwitcher({
  primaryEntries,
  overflowEntries,
  activePlatformId,
  onSelectPage,
  onOpenPlatformLayout,
}: MeridianProviderSwitcherProps) {
  const { t } = useTranslation();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreContainerRef = useRef<HTMLDivElement | null>(null);

  const isOverflowActive =
    !!activePlatformId &&
    overflowEntries.some((entry) => entry.platformIds.includes(activePlatformId));

  useEffect(() => {
    if (!moreOpen) {
      return;
    }
    const handleMouseDown = (event: MouseEvent) => {
      if (moreContainerRef.current?.contains(event.target as Node)) {
        return;
      }
      setMoreOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  return (
    <div className="meridian-provider-switcher">
      <div className="meridian-provider-chips" role="list">
        {primaryEntries.map((entry) => {
          const active =
            !!activePlatformId && entry.platformIds.includes(activePlatformId);
          return (
            <button
              key={entry.id}
              type="button"
              className={`meridian-provider-chip${active ? ' is-active' : ''}${entry.disabled ? ' is-disabled' : ''}`}
              aria-current={active ? 'true' : undefined}
              onClick={() => onSelectPage(entry.targetPage)}
              title={entry.disabled ? `${entry.label} (${t(meridianKey('context.disabledBadge'))})` : entry.label}
            >
              <span className="meridian-provider-chip-icon" aria-hidden="true">
                {renderPlatformIcon(entry.targetPlatformId, 15)}
              </span>
              <span className="meridian-provider-chip-label">{entry.label}</span>
            </button>
          );
        })}
      </div>

      <div className="meridian-provider-more" ref={moreContainerRef}>
        <button
          type="button"
          className={`meridian-provider-chip meridian-provider-more-btn${moreOpen || isOverflowActive ? ' is-active' : ''}`}
          aria-expanded={moreOpen}
          aria-haspopup="menu"
          onClick={() => setMoreOpen((prev) => !prev)}
        >
          <span>{t(meridianKey('context.morePlatforms'))}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>

        {moreOpen ? (
          <div className="meridian-provider-popover" role="menu">
            <div className="meridian-provider-popover-list">
              {overflowEntries.map((entry) => {
                const entryActive =
                  !!activePlatformId && entry.platformIds.includes(activePlatformId);
                return (
                  <div key={entry.id} className="meridian-provider-popover-group">
                    <button
                      type="button"
                      role="menuitem"
                      className={`meridian-provider-popover-item${entryActive ? ' is-active' : ''}`}
                      onClick={() => {
                        onSelectPage(entry.targetPage);
                        setMoreOpen(false);
                      }}
                    >
                      <span className="meridian-provider-popover-icon" aria-hidden="true">
                        {renderPlatformIcon(entry.targetPlatformId, 15)}
                      </span>
                      <span className="meridian-provider-popover-label">{entry.label}</span>
                      {entry.hidden ? (
                        <span className="meridian-provider-popover-badge">
                          {t(meridianKey('context.hiddenBadge'))}
                        </span>
                      ) : null}
                      {entry.disabled ? (
                        <span className="meridian-provider-popover-badge">
                          {t(meridianKey('context.disabledBadge'))}
                        </span>
                      ) : null}
                    </button>

                    {entry.children.length > 1 ? (
                      <div className="meridian-provider-popover-children">
                        {entry.children.map((child) => {
                          const childActive = activePlatformId === child.platformId;
                          return (
                            <button
                              key={`${entry.id}:${child.platformId}`}
                              type="button"
                              role="menuitem"
                              className={`meridian-provider-popover-subitem${childActive ? ' is-active' : ''}`}
                              onClick={() => {
                                onSelectPage(child.page);
                                setMoreOpen(false);
                              }}
                            >
                              <span className="meridian-provider-popover-icon" aria-hidden="true">
                                {renderPlatformIcon(child.platformId, 14)}
                              </span>
                              <span>{child.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="meridian-provider-popover-footer">
              <button
                type="button"
                role="menuitem"
                className="meridian-provider-popover-manage"
                onClick={() => {
                  setMoreOpen(false);
                  onOpenPlatformLayout();
                }}
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                <span>{t(meridianKey('context.managePlatforms'))}</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

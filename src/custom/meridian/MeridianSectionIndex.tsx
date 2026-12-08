import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface MeridianSectionIndexProps {
  children: ReactNode;
}

type SettingsTabIndex = 0 | 1 | 2 | 3;

interface SectionItem {
  id: string;
  labelKey: string;
  tabIndex: SettingsTabIndex;
  anchorId?: string;
}

const SETTINGS_SECTIONS: readonly SectionItem[] = [
  { id: 'general', labelKey: 'settings.tabs.general', tabIndex: 0, anchorId: 'general' },
  { id: 'appearance', labelKey: 'settings.general.appearance', tabIndex: 0, anchorId: 'appearance' },
  { id: 'account-management', labelKey: 'settings.general.accountManagement', tabIndex: 0, anchorId: 'account-management' },
  { id: 'providers', labelKey: 'dashboard.stats.providers', tabIndex: 0, anchorId: 'providers' },
  { id: 'network', labelKey: 'settings.tabs.network', tabIndex: 1 },
  { id: 'data', labelKey: 'settings.tabs.data', tabIndex: 2 },
  { id: 'about', labelKey: 'settings.tabs.about', tabIndex: 3 },
];

export function MeridianSectionIndex({ children }: MeridianSectionIndexProps) {
  const { t } = useTranslation();
  const [selectedSectionId, setSelectedSectionId] = useState<string>('general');
  const [activeTabIndex, setActiveTabIndex] = useState<SettingsTabIndex>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [noMatches, setNoMatches] = useState(false);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const handleSelectSection = (section: SectionItem) => {
    setSelectedSectionId(section.id);
    setActiveTabIndex(section.tabIndex);
    const tabButtons = document.querySelectorAll<HTMLButtonElement>(
      '.settings-page-tabs-row .filter-tab',
    );
    tabButtons.item(section.tabIndex)?.click();

    if (section.anchorId) {
      window.requestAnimationFrame(() => {
        const anchor = contentRef.current?.querySelector<HTMLElement>(
          `[data-settings-section="${section.anchorId}"]`,
        );
        anchor?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.requestAnimationFrame(() => {
        const scroller = document.querySelector<HTMLElement>('.meridian-main-wrapper');
        scroller?.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  };

  // Scroll-spy for sections inside the General tab
  useEffect(() => {
    if (activeTabIndex !== 0) {
      return;
    }
    const scroller = document.querySelector<HTMLElement>('.meridian-main-wrapper');
    const container = contentRef.current;
    if (!scroller || !container) {
      return;
    }

    const updateActiveByScroll = () => {
      const anchors = Array.from(
        container.querySelectorAll<HTMLElement>('[data-settings-section]'),
      );
      if (anchors.length === 0) return;

      const scrollerTop = scroller.getBoundingClientRect().top;
      let currentId = anchors[0].dataset.settingsSection || 'general';
      for (const anchor of anchors) {
        const rect = anchor.getBoundingClientRect();
        if (rect.top - scrollerTop <= 140) {
          currentId = anchor.dataset.settingsSection || currentId;
        }
      }
      setSelectedSectionId(currentId);
    };

    scroller.addEventListener('scroll', updateActiveByScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', updateActiveByScroll);
    };
  }, [activeTabIndex]);

  // Filter settings rows inside current tab based on searchQuery
  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;

    const q = searchQuery.trim().toLowerCase();
    const rows = Array.from(container.querySelectorAll<HTMLElement>('.settings-row'));
    let matchCount = 0;

    for (const row of rows) {
      if (!q) {
        row.style.display = '';
        matchCount += 1;
        continue;
      }
      const text = (row.textContent || '').toLowerCase();
      const matched = text.includes(q);
      row.style.display = matched ? '' : 'none';
      if (matched) matchCount += 1;
    }

    setNoMatches(Boolean(q) && rows.length > 0 && matchCount === 0);
  }, [searchQuery, activeTabIndex]);

  return (
    <div className="meridian-settings-layout">
      <nav
        className="meridian-section-index"
        aria-label={t('settings.title')}
      >
        <div className="meridian-section-index-title">
          {t('settings.title')}
        </div>

        <div className="meridian-settings-search-box">
          <Search size={13} aria-hidden="true" />
          <input
            type="text"
            className="meridian-settings-search-input"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={t('meridian.settings.searchPlaceholder', 'Search settings…')}
            aria-label={t('meridian.settings.searchPlaceholder', 'Search settings…')}
          />
          {searchQuery ? (
            <button
              type="button"
              className="meridian-settings-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label={t('common.close')}
            >
              <X size={12} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="meridian-section-index-list">
          {SETTINGS_SECTIONS.map((section) => {
            const active = selectedSectionId === section.id;
            return (
              <button
                key={section.id}
                type="button"
                className={`meridian-section-index-btn${active ? ' is-active' : ''}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => handleSelectSection(section)}
              >
                {t(section.labelKey)}
              </button>
            );
          })}
        </div>
      </nav>

      <div ref={contentRef} className="meridian-settings-content">
        {noMatches ? (
          <div className="meridian-empty-panel" style={{ marginBottom: 12 }}>
            <p className="meridian-panel-empty">
              {t('meridian.settings.noMatches', 'No matching settings found')}
            </p>
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}

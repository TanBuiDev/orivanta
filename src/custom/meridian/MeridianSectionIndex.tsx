import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface MeridianSectionIndexProps {
  children: ReactNode;
}

type SettingsTabIndex = 0 | 1 | 2 | 3;

interface SectionItem {
  id: string;
  labelKey: string;
  tabIndex: SettingsTabIndex;
  scrollFraction?: number;
}

const SETTINGS_SECTIONS: readonly SectionItem[] = [
  { id: 'general', labelKey: 'settings.tabs.general', tabIndex: 0, scrollFraction: 0 },
  { id: 'appearance', labelKey: 'settings.general.appearance', tabIndex: 0, scrollFraction: 0.16 },
  { id: 'sync', labelKey: 'settings.general.accountManagement', tabIndex: 0, scrollFraction: 0.42 },
  { id: 'providers', labelKey: 'dashboard.stats.providers', tabIndex: 0, scrollFraction: 0.72 },
  { id: 'network', labelKey: 'settings.tabs.network', tabIndex: 1 },
  { id: 'data', labelKey: 'settings.tabs.data', tabIndex: 2 },
  { id: 'about', labelKey: 'settings.tabs.about', tabIndex: 3 },
];

export function MeridianSectionIndex({ children }: MeridianSectionIndexProps) {
  const { t } = useTranslation();
  const [selectedSectionId, setSelectedSectionId] = useState<string>('general');

  const handleSelectSection = (section: SectionItem) => {
    setSelectedSectionId(section.id);
    const tabButtons = document.querySelectorAll<HTMLButtonElement>(
      '.settings-page-tabs-row .filter-tab',
    );
    tabButtons.item(section.tabIndex)?.click();

    if (typeof section.scrollFraction === 'number') {
      window.requestAnimationFrame(() => {
        const scroller = document.querySelector<HTMLElement>('.meridian-main-wrapper');
        if (!scroller) {
          return;
        }
        const targetTop = Math.round(
          (scroller.scrollHeight - scroller.clientHeight) * section.scrollFraction!,
        );
        scroller.scrollTo({
          top: Math.max(0, targetTop),
          behavior: 'smooth',
        });
      });
    }
  };

  return (
    <div className="meridian-settings-layout">
      <nav
        className="meridian-section-index"
        aria-label={t('settings.title')}
      >
        <div className="meridian-section-index-title">
          {t('settings.title')}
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

      <div className="meridian-settings-content">{children}</div>
    </div>
  );
}

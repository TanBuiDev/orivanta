import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { meridianKey } from './meridianI18n';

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
  { id: 'general', labelKey: meridianKey('settingsIndex.generalLanguage'), tabIndex: 0, scrollFraction: 0 },
  { id: 'appearance', labelKey: meridianKey('settingsIndex.appearanceA11y'), tabIndex: 0, scrollFraction: 0.16 },
  { id: 'sync', labelKey: meridianKey('settingsIndex.accountsSync'), tabIndex: 0, scrollFraction: 0.42 },
  { id: 'providers', labelKey: meridianKey('settingsIndex.aiToolsProviders'), tabIndex: 0, scrollFraction: 0.72 },
  { id: 'network', labelKey: meridianKey('settingsIndex.networkApi'), tabIndex: 1 },
  { id: 'data', labelKey: meridianKey('settingsIndex.dataBackup'), tabIndex: 2 },
  { id: 'about', labelKey: meridianKey('settingsIndex.updatesAbout'), tabIndex: 3 },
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
        aria-label={t(meridianKey('settingsIndex.title'))}
      >
        <div className="meridian-section-index-title">
          {t(meridianKey('settingsIndex.title'))}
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

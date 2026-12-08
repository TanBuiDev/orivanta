import type { ReactNode } from 'react';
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

export function MeridianUtilityDesk({
  children,
}: MeridianUtilityDeskProps) {
  return (
    <div className="meridian-utility-desk">
      <div className="meridian-legacy-embed">{children}</div>
    </div>
  );
}

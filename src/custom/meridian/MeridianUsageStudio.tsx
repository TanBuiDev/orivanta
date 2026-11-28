import type { ReactNode } from 'react';
import type { Page } from '../../types/navigation';
import type { MeridianProviderSummary } from './accountExplorerModel';

interface MeridianUsageStudioProps {
  providerSummaries: MeridianProviderSummary[];
  onNavigate: (page: Page) => void;
  children: ReactNode;
}

export function MeridianUsageStudio({
  children,
}: MeridianUsageStudioProps) {
  return (
    <div className="meridian-usage-studio">
      <div className="meridian-legacy-embed">{children}</div>
    </div>
  );
}

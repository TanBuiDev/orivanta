import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  HelpCircle,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type MeridianStatusTone =
  | 'ready'
  | 'warning'
  | 'danger'
  | 'stale'
  | 'unknown'
  | 'offline';

interface MeridianStatusPillProps {
  tone: MeridianStatusTone;
  label?: string;
  compact?: boolean;
}

const STATUS_LABEL_KEY: Record<MeridianStatusTone, string> = {
  ready: 'instances.status.ready',
  warning: 'codex.resetHistory.legacyReasonQuota',
  danger: 'codex.proxy.activity.level_error',
  stale: 'codex.resetHistory.legacyReasonQuota',
  unknown: 'common.unknown',
  offline: 'accounts.status.disabled',
};

export function MeridianStatusPill({ tone, label, compact = false }: MeridianStatusPillProps) {
  const { t } = useTranslation();

  const resolvedLabel = label ?? t(STATUS_LABEL_KEY[tone]);

  const renderIcon = () => {
    switch (tone) {
      case 'ready':
        return <CheckCircle2 size={13} aria-hidden="true" />;
      case 'warning':
        return <AlertTriangle size={13} aria-hidden="true" />;
      case 'danger':
        return <XCircle size={13} aria-hidden="true" />;
      case 'stale':
        return <Clock3 size={13} aria-hidden="true" />;
      case 'offline':
        return <WifiOff size={13} aria-hidden="true" />;
      case 'unknown':
      default:
        return <HelpCircle size={13} aria-hidden="true" />;
    }
  };

  return (
    <span className={`meridian-status-pill is-${tone}${compact ? ' is-compact' : ''}`}>
      {renderIcon()}
      <span>{resolvedLabel}</span>
    </span>
  );
}

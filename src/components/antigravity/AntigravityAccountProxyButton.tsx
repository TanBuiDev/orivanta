import { Shield, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Account } from '../../types/account';
import { useAntigravityProxyStore } from '../../stores/useAntigravityProxyStore';
import { proxySummary } from '../../utils/codexProxyPresentation';

/**
 * Antigravity 账号卡片与列表上的独立出口代理入口：
 * - `button`: 完整按钮（默认）
 * - `badge`: 仅在已绑定或异常时显示的紧凑徽章（用于卡片标题栏）
 * - `menu-item`: 下拉菜单项（用于卡片 `•••` 操作菜单）
 */
export function AntigravityAccountProxyButton({
  account,
  onOpen,
  variant = 'button',
  onAfterOpen,
}: {
  account: Account;
  onOpen: (accountId: string) => void;
  variant?: 'button' | 'badge' | 'menu-item';
  onAfterOpen?: () => void;
}) {
  const { t } = useTranslation();
  const view = useAntigravityProxyStore((state) => state.views[account.id]);
  const failed = useAntigravityProxyStore((state) => state.failed);
  const saved = Boolean(view?.binding || view?.legacyBound || view?.error);
  const hasError = Boolean(failed || view?.error);
  const status = failed ? t('codex.proxy.runtimeReadFailed') : view?.error ? t('codex.proxy.unified.errorStale')
    : view?.binding ? proxySummary(view.binding) : view?.legacyBound ? t('codex.proxy.legacyBoundHint') : t('codex.proxy.filter_unbound');
  const Icon = saved ? ShieldCheck : Shield;
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onAfterOpen?.();
    onOpen(account.id);
  };

  if (variant === 'badge') {
    if (!saved) {
      return null;
    }
    return (
      <button
        type="button"
        className={`ag-account-proxy-badge${hasError ? ' is-error' : ''}`}
        title={`${status} · ${t('codex.proxy.management')}`}
        aria-label={`${t('codex.proxy.action')}: ${status}`}
        onClick={handleClick}
      >
        <Icon size={12} aria-hidden="true" />
      </button>
    );
  }

  if (variant === 'menu-item') {
    return (
      <button
        type="button"
        role="menuitem"
        className={`meridian-dropdown-item${saved ? ' is-proxy-bound' : ''}`}
        title={`${status} · ${t('codex.proxy.management')}`}
        onClick={handleClick}
      >
        <Icon size={14} aria-hidden="true" />
        <span>{t('codex.proxy.action')}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`ag-account-proxy-btn${saved ? ' is-bound' : ''}`}
      title={`${status} · ${t('codex.proxy.management')}`}
      onClick={handleClick}
    >
      <Icon size={13} aria-hidden="true" />
      {t('codex.proxy.action')}
    </button>
  );
}

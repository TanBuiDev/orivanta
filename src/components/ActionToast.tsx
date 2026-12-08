import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './ActionToast.css';

export type ActionToastTone = 'error' | 'success' | 'info' | 'warning';

export interface ActionToastMessage {
  text: string;
  tone?: ActionToastTone;
}

export interface ActionToastProps {
  message: ActionToastMessage | null;
  onClose: () => void;
  /** Tự động đóng sau số mili-giây (mặc định 1800ms). Đặt 0 để tắt tự đóng. */
  durationMs?: number;
}

export function ActionToast({
  message,
  onClose,
  durationMs = 1800,
}: ActionToastProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!message || durationMs <= 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      onClose();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, durationMs, onClose]);

  if (!message || typeof document === 'undefined') {
    return null;
  }

  const tone: ActionToastTone = message.tone ?? 'success';
  const Icon =
    tone === 'error' || tone === 'warning'
      ? AlertCircle
      : tone === 'info'
        ? Info
        : CheckCircle2;

  return createPortal(
    <div
      className={`action-toast is-${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
    >
      <Icon size={16} className="action-toast-icon" aria-hidden="true" />
      <span className="action-toast-text">{message.text}</span>
      <button
        type="button"
        className="action-toast-close"
        onClick={onClose}
        aria-label={t('common.close', 'Close')}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>,
    document.body,
  );
}

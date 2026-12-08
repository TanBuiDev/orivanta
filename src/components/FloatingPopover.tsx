import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import './FloatingPopover.css';

const POPOVER_OPEN_EVENT = 'orivanta:floating-popover-open';

export interface FloatingPopoverProps {
  trigger: ReactNode;
  triggerClassName?: string;
  triggerTitle?: string;
  triggerAriaLabel?: string;
  title?: ReactNode;
  headerExtra?: ReactNode;
  width?: number;
  maxHeight?: number;
  preferredPlacement?: 'top' | 'bottom';
  align?: 'start' | 'end';
  className?: string;
  children: ReactNode | ((close: () => void) => ReactNode);
}

/**
 * Reusable portal-based floating popover anchored to its trigger.
 * Keeps parent cards/grids from stretching and dismisses on outside click or Escape.
 */
export function FloatingPopover({
  trigger,
  triggerClassName,
  triggerTitle,
  triggerAriaLabel,
  title,
  headerExtra,
  width = 340,
  maxHeight = 320,
  preferredPlacement = 'bottom',
  align = 'start',
  className,
  children,
}: FloatingPopoverProps) {
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placement: 'top' | 'bottom' }>({
    top: 0,
    left: 0,
    placement: preferredPlacement,
  });

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const gap = 8;
    const margin = 12;
    const resolvedWidth = Math.min(width, window.innerWidth - margin * 2);
    const panelHeight = Math.min(panelRef.current?.offsetHeight || maxHeight + 48, maxHeight + 60);

    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;

    let placement: 'top' | 'bottom' = preferredPlacement;
    if (preferredPlacement === 'bottom' && spaceBelow < panelHeight && spaceAbove > spaceBelow) {
      placement = 'top';
    } else if (preferredPlacement === 'top' && spaceAbove < panelHeight && spaceBelow > spaceAbove) {
      placement = 'bottom';
    }

    const rawTop = placement === 'bottom' ? rect.bottom + gap : rect.top - gap - panelHeight;
    const top = Math.max(margin, Math.min(rawTop, window.innerHeight - panelHeight - margin));

    const rawLeft = align === 'end' ? rect.right - resolvedWidth : rect.left;
    const left = Math.max(margin, Math.min(rawLeft, window.innerWidth - resolvedWidth - margin));

    setCoords({ top, left, placement });
  }, [align, maxHeight, preferredPlacement, width]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        window.dispatchEvent(new CustomEvent(POPOVER_OPEN_EVENT, { detail: popoverId }));
      }
      return next;
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleOtherPopoverOpen = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail !== popoverId) {
        setOpen(false);
      }
    };

    const handleScrollOrResize = (event: Event) => {
      const target = event.target as Node | null;
      if (target && panelRef.current?.contains(target)) {
        return;
      }
      updatePosition();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener(POPOVER_OPEN_EVENT, handleOtherPopoverOpen);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener(POPOVER_OPEN_EVENT, handleOtherPopoverOpen);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open, popoverId, updatePosition]);

  const panelStyle: CSSProperties = {
    top: `${coords.top}px`,
    left: `${coords.left}px`,
    width: `${Math.min(width, typeof window !== 'undefined' ? window.innerWidth - 24 : width)}px`,
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        title={triggerTitle}
        aria-label={triggerAriaLabel ?? triggerTitle}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={handleToggle}
      >
        {trigger}
      </button>
      {open &&
        createPortal(
          <div
            ref={panelRef}
            className={['meridian-floating-popover', `is-${coords.placement}`, className]
              .filter(Boolean)
              .join(' ')}
            style={panelStyle}
            role="dialog"
          >
            {(title || headerExtra) && (
              <div className="meridian-floating-popover-header">
                <div className="meridian-floating-popover-title">{title}</div>
                <div className="meridian-floating-popover-header-actions">
                  {headerExtra}
                  <button
                    type="button"
                    className="meridian-floating-popover-close"
                    onClick={close}
                    aria-label="Close"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            )}
            <div
              className="meridian-floating-popover-body"
              style={{ maxHeight: `${maxHeight}px` }}
            >
              {typeof children === 'function' ? children(close) : children}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

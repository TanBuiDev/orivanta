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
import './ActionMenu.css';

const ACTION_MENU_OPEN_EVENT = 'orivanta:action-menu-open';

export interface ActionMenuProps {
  className?: string;
  trigger: ReactNode;
  triggerClassName?: string;
  triggerTitle?: string;
  triggerAriaLabel?: string;
  panelClassName?: string;
  preferredPlacement?: 'top' | 'bottom';
  portal?: boolean;
  children: ReactNode | ((close: () => void) => ReactNode);
}

/**
 * Reusable dropdown action menu with outside-click, Escape,
 * single-open coordination, and viewport-aware auto-flip placement.
 */
export function ActionMenu({
  className,
  trigger,
  triggerClassName,
  triggerTitle,
  triggerAriaLabel,
  panelClassName,
  preferredPlacement = 'bottom',
  portal = false,
  children,
}: ActionMenuProps) {
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<'top' | 'bottom'>(preferredPlacement);
  const [portalStyle, setPortalStyle] = useState<CSSProperties | undefined>(undefined);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const resolvePlacement = useCallback((): 'top' | 'bottom' => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return preferredPlacement;
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;
    const minNeeded = 230;
    if (preferredPlacement === 'top') {
      return spaceAbove < minNeeded && spaceBelow > spaceAbove ? 'bottom' : 'top';
    }
    return spaceBelow < minNeeded && spaceAbove > spaceBelow ? 'top' : 'bottom';
  }, [preferredPlacement]);

  const updatePortalCoords = useCallback(() => {
    if (!portal || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const nextPlacement = resolvePlacement();
    setPlacement(nextPlacement);
    const panelHeight = panelRef.current?.offsetHeight || 190;
    const panelWidth = Math.max(panelRef.current?.offsetWidth || 210, 210);
    const top =
      nextPlacement === 'bottom'
        ? Math.min(rect.bottom + 6, window.innerHeight - panelHeight - 10)
        : Math.max(10, rect.top - panelHeight - 6);
    const left = Math.max(10, Math.min(rect.right - panelWidth, window.innerWidth - panelWidth - 10));
    setPortalStyle({
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      right: 'auto',
      bottom: 'auto',
      zIndex: 11500,
    });
  }, [portal, resolvePlacement]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setPlacement(resolvePlacement());
        window.dispatchEvent(new CustomEvent(ACTION_MENU_OPEN_EVENT, { detail: menuId }));
      }
      return next;
    });
  };

  useLayoutEffect(() => {
    if (open && portal) {
      updatePortalCoords();
    }
  }, [open, portal, updatePortalCoords]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !containerRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleOtherMenuOpen = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail !== menuId) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener(ACTION_MENU_OPEN_EVENT, handleOtherMenuOpen);
    if (portal) {
      window.addEventListener('resize', updatePortalCoords);
      window.addEventListener('scroll', updatePortalCoords, true);
    }
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener(ACTION_MENU_OPEN_EVENT, handleOtherMenuOpen);
      if (portal) {
        window.removeEventListener('resize', updatePortalCoords);
        window.removeEventListener('scroll', updatePortalCoords, true);
      }
    };
  }, [open, menuId, portal, updatePortalCoords]);

  const rootClassName = ['meridian-action-menu', className].filter(Boolean).join(' ');
  const resolvedPanelClassName = [
    'meridian-dropdown-panel',
    placement === 'top' ? 'is-top' : 'is-bottom',
    portal ? 'is-portal' : '',
    panelClassName,
  ]
    .filter(Boolean)
    .join(' ');

  const menuPanel = open ? (
    <div ref={panelRef} className={resolvedPanelClassName} style={portal ? portalStyle : undefined} role="menu">
      {typeof children === 'function' ? children(close) : children}
    </div>
  ) : null;

  return (
    <div ref={containerRef} className={rootClassName}>
      <button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        title={triggerTitle}
        aria-label={triggerAriaLabel ?? triggerTitle}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={handleToggle}
      >
        {trigger}
      </button>
      {portal && menuPanel ? createPortal(menuPanel, document.body) : menuPanel}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useTranslation } from 'react-i18next';
import { changeLanguage, normalizeLanguage } from '../../i18n';
import type { Page } from '../../types/navigation';
import {
  normalizeMeridianPage,
  resolveWorkspaceForPage,
  type MeridianWorkspaceId,
} from './navigationAdapter';

export type MeridianShellMode = 'meridian' | 'legacy';
export type MeridianResolvedTheme = 'light' | 'dark';

const SHELL_MODE_STORAGE_KEY = 'orivanta.meridian.shell_mode.v1';

function readInitialShellMode(): MeridianShellMode {
  try {
    const raw = localStorage.getItem(SHELL_MODE_STORAGE_KEY);
    return raw === 'legacy' ? 'legacy' : 'meridian';
  } catch {
    return 'meridian';
  }
}

function readDocumentTheme(): MeridianResolvedTheme {
  if (typeof document === 'undefined') {
    return 'light';
  }
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function useMeridianUIState(page: Page) {
  const { i18n } = useTranslation();
  const [shellMode, setShellModeState] = useState<MeridianShellMode>(readInitialShellMode);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<MeridianResolvedTheme>(readDocumentTheme);
  const [lastPageByWorkspace, setLastPageByWorkspace] = useState<
    Partial<Record<MeridianWorkspaceId, Page>>
  >(() => {
    const normalized = normalizeMeridianPage(page);
    return { [resolveWorkspaceForPage(normalized)]: normalized };
  });

  useEffect(() => {
    const normalized = normalizeMeridianPage(page);
    const workspace = resolveWorkspaceForPage(normalized);
    setLastPageByWorkspace((prev) => {
      if (prev[workspace] === normalized) {
        return prev;
      }
      return { ...prev, [workspace]: normalized };
    });
  }, [page]);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
      return;
    }
    setResolvedTheme(readDocumentTheme());
    const observer = new MutationObserver(() => {
      setResolvedTheme(readDocumentTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const setShellMode = useCallback((nextMode: MeridianShellMode) => {
    setShellModeState(nextMode);
    try {
      localStorage.setItem(SHELL_MODE_STORAGE_KEY, nextMode);
    } catch {
      // ignore storage failures
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme: MeridianResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', nextTheme);
    }
    setResolvedTheme(nextTheme);
    void invoke('patch_general_config', { updates: { theme: nextTheme } })
      .then(() => {
        window.dispatchEvent(new Event('config-updated'));
      })
      .catch(() => {
        // Allow local preview in browser/mock mode without Tauri backend.
      });
  }, [resolvedTheme]);

  const currentLanguage = normalizeLanguage(i18n.language || 'vi');

  const selectLanguage = useCallback((nextLanguage: 'vi' | 'en') => {
    void changeLanguage(nextLanguage);
    window.dispatchEvent(
      new CustomEvent('general-language-updated', { detail: { language: nextLanguage } }),
    );
    void invoke('patch_general_config', { updates: { language: nextLanguage } })
      .then(() => {
        window.dispatchEvent(new Event('config-updated'));
      })
      .catch(() => {
        // Allow local preview in browser/mock mode without Tauri backend.
      });
  }, []);

  return {
    shellMode,
    setShellMode,
    inspectorOpen,
    setInspectorOpen,
    commandPaletteOpen,
    setCommandPaletteOpen,
    resolvedTheme,
    toggleTheme,
    currentLanguage,
    selectLanguage,
    lastPageByWorkspace,
  };
}

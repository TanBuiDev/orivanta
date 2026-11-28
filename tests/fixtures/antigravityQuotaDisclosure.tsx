import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import type { TFunction } from 'i18next';
import { AntigravityQuotaSection } from '../../src/components/AntigravityQuotaSection';
import type { AgQuotaDisplayItem } from '../../src/presentation/platformAccountPresentation';

const modelItems: AgQuotaDisplayItem[] = [
  { key: 'claude-sonnet', label: 'Claude Sonnet', percentage: 0, resetTime: '' },
  { key: 'gemini-pro-high', label: 'Gemini Pro High', percentage: 60, resetTime: '' },
  { key: 'gemini-pro-low', label: 'Gemini Pro Low', percentage: 90, resetTime: '' },
];
const summary = [{ key: 'claude:weekly', label: 'Claude (Weekly)', percentage: 42, resetTime: '' }];
const t = ((key: string) => key) as TFunction;
const app = createRoot(document.querySelector('main')!);

function visibleDetails(): Element | null {
  return document.querySelector('[role="dialog"], details[open]');
}

function exerciseDisclosure(items: AgQuotaDisplayItem[]) {
  flushSync(() => app.render(<AntigravityQuotaSection items={items} modelItems={modelItems} t={t} />));
  const trigger = document.querySelector<HTMLElement>('button[aria-haspopup="dialog"], details > summary');
  if (!trigger || visibleDetails()) throw new Error('Expected a closed model disclosure');
  flushSync(() => trigger.click());
  const detail = visibleDetails();
  if (!detail) throw new Error('Model disclosure did not open');
  const rows = Array.from(detail.querySelectorAll('.ag-quota-cell, .ag-model-popover-item'), row => [
    row.querySelector('.ag-quota-cell-label, .ag-model-popover-name')?.textContent,
    row.querySelector('.ag-quota-cell-pct')?.textContent,
  ]);
  flushSync(() => trigger.click());
  if (visibleDetails()) throw new Error('Model disclosure did not close');
  return rows;
}

try {
  document.querySelector('output')!.textContent = JSON.stringify([
    exerciseDisclosure(summary), exerciseDisclosure([]),
  ]);
} catch (error) {
  document.querySelector('output')!.textContent = String(error);
}

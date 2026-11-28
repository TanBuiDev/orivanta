import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { build } from 'vite';

const edge = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles]
  .filter((dir): dir is string => Boolean(dir))
  .map(dir => join(dir, 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
  .find(existsSync);

test('opening model quotas shows only model percentages, with or without account windows', {
  skip: edge ? false : 'Requires Microsoft Edge on Windows',
}, async () => {
  const directory = await mkdtemp(join(tmpdir(), 'orivanta-quota-ui-'));
  try {
    await build({
      configFile: false,
      publicDir: false,
      logLevel: 'error',
      define: { 'process.env.NODE_ENV': JSON.stringify('production') },
      build: {
        outDir: directory,
        emptyOutDir: false,
        lib: {
          entry: fileURLToPath(new URL('./fixtures/antigravityQuotaDisclosure.tsx', import.meta.url)),
          formats: ['iife'],
          name: 'QuotaFixture',
          fileName: () => 'fixture.js',
        },
      },
    });
    const page = join(directory, 'index.html');
    await writeFile(page, '<!doctype html><meta charset="utf-8"><main></main><output></output><script src="fixture.js"></script>');
    const { stdout } = await promisify(execFile)(edge!, [
      '--headless=new', '--no-first-run', '--disable-background-networking', '--disable-gpu',
      '--user-data-dir=' + join(directory, 'profile'), '--dump-dom', pathToFileURL(page).href,
    ], { timeout: 30_000, windowsHide: true });
    const output = stdout.match(/<output>([^<]*)<\/output>/)?.[1];
    assert.ok(output, 'The browser fixture must finish');
    const expected = [['Claude Sonnet', '0%'], ['Gemini Pro High', '60%'], ['Gemini Pro Low', '90%']];
    assert.deepEqual(JSON.parse(output), [expected, expected]);
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 });
  }
});

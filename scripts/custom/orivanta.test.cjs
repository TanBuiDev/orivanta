const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '../..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const json = (file) => JSON.parse(read(file));

test('desktop identity and updater stay isolated from Cockpit Tools', () => {
  const config = json('src-tauri/tauri.conf.json');
  assert.equal(config.productName, 'Orivanta');
  assert.equal(config.identifier, 'dev.tanbuidev.orivanta');
  assert.equal(config.mainBinaryName, 'orivanta');
  assert.deepEqual(config.plugins['deep-link'].desktop.schemes, ['orivanta']);
  assert.equal(config.bundle.windows.nsis.installerHooks, undefined);
  assert.equal(json('src-tauri/tauri.dev.conf.json').identifier, 'dev.tanbuidev.orivanta.dev');

  for (const file of readdirSync(path.join(root, 'src-tauri'))) {
    if (!/^tauri(?:\..+)?\.conf\.json$/.test(file)) continue;
    const overlay = json(`src-tauri/${file}`);
    assert.equal(overlay.plugins?.updater, undefined, file);
    assert.notEqual(overlay.bundle?.createUpdaterArtifacts, true, file);
  }
  for (const file of readdirSync(path.join(root, 'src-tauri/capabilities'))) {
    assert.doesNotMatch(read(`src-tauri/capabilities/${file}`), /"updater:/, file);
  }
  const startup = read('src-tauri/src/lib.rs');
  assert.doesNotMatch(startup, /tauri_plugin_updater::Builder|commands::update::install_linux_update,/);
  assert.doesNotMatch(read('crates/cockpit-core/src/modules/data_paths.rs'), /\.cockpit_tools|\.antigravity_cockpit|COCKPIT_TOOLS_DATA_DIR/);
});

function leaves(object, prefix = '') {
  return Object.fromEntries(Object.entries(object).flatMap(([key, value]) => {
    const name = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [[name, value]] : Object.entries(leaves(value, name));
  }));
}

function variables(value) {
  return Array.from(value.matchAll(/\{\{\s*([^}]+?)\s*\}\}/g), ([, name]) => name).sort();
}

test('Vietnamese and English overrides preserve keys and interpolation', () => {
  const meridianByLanguage = {};
  for (const language of ['en', 'vi']) {
    const base = leaves(json(`src/locales/${language}.json`));
    const overrides = leaves(json(`src/i18n/orivanta/${language}.json`));
    meridianByLanguage[language] = {};
    for (const [key, value] of Object.entries(overrides)) {
      assert.ok(value.trim(), `${language}: empty ${key}`);
      if (key.startsWith('meridian.')) {
        meridianByLanguage[language][key] = value;
        continue;
      }
      assert.equal(typeof base[key], 'string', `${language}: ${key}`);
      assert.deepEqual(variables(value), variables(base[key]), `${language}: ${key}`);
    }
  }

  const enMeridianKeys = Object.keys(meridianByLanguage.en).sort();
  const viMeridianKeys = Object.keys(meridianByLanguage.vi).sort();
  assert.deepEqual(viMeridianKeys, enMeridianKeys, 'meridian.* keys must match between en and vi');
  for (const key of enMeridianKeys) {
    assert.deepEqual(
      variables(meridianByLanguage.vi[key]),
      variables(meridianByLanguage.en[key]),
      `meridian interpolation mismatch: ${key}`,
    );
  }

  const meridianDir = path.join(root, 'src/custom/meridian');
  if (readdirSync(meridianDir).length > 0) {
    const usedKeys = new Set();
    const walk = (dir) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
          const content = readFileSync(fullPath, 'utf8');
          for (const match of content.matchAll(/meridianKey\(\s*['"]([^'"]+)['"]\s*\)/g)) {
            usedKeys.add(`meridian.${match[1]}`);
          }
        }
      }
    };
    walk(meridianDir);
    for (const key of usedKeys) {
      assert.equal(typeof meridianByLanguage.en[key], 'string', `missing en meridian key: ${key}`);
      assert.equal(typeof meridianByLanguage.vi[key], 'string', `missing vi meridian key: ${key}`);
    }
  }
});

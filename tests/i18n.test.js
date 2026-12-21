import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DICT_KEYS, defaultText } from '../src/lib/i18n.js';

const LANGS = ['en', 'pt', 'fr', 'ko', 'zh', 'ru'];
const vars = (text) => (text.match(/\{\w+\}/g) || []).sort().join();

test('los textos del planificador tienen traducción a los 6 idiomas', () => {
  const keys = new Set(DICT_KEYS);
  ['screens/Planner.jsx', 'components/MyPlans.jsx', 'components/PlacePicker.jsx'].forEach((file) => {
    const code = fs.readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
    for (const [, key] of code.matchAll(/\bt\('([^']+)'/g)) assert.ok(keys.has(key), `${file}: falta "${key}"`);
  });
});

test('ninguna traducción está vacía ni pierde sus variables', () => {
  DICT_KEYS.forEach((key) => LANGS.forEach((lang) => {
    const text = defaultText(lang, key);
    assert.ok(text, `${lang}: "${key}" vacío`);
    assert.equal(vars(text), vars(key), `${lang}: "${key}" cambió sus variables`);
  }));
});

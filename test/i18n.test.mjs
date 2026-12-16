// Tests for the UI strings: the locale files in src/locales (one flat JSON file per language, synced
// with the translation platform, see docs/translating.md) and the language helpers in core/i18n.js.
// Run: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pickLanguage, languageOptions, normalizeLanguageCode, htmlLang } from '../core/i18n.js';

const DIR = new URL('../src/locales/', import.meta.url);
const locales = Object.fromEntries(readdirSync(DIR).filter((f) => f.endsWith('.json')).sort()
  .map((f) => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, DIR), 'utf8'))]));
const en = locales.en;
const placeholders = (s) => (s.match(/\{[a-zA-Z]+\}/g) || []).sort();

test('the shipped languages are all there, Bengali included', () => {
  assert.deepEqual(Object.keys(locales), ['bn', 'de', 'en', 'fr', 'zh_cn']);
});

test('every locale file is flat: string keys to string values', () => {
  for (const [code, strings] of Object.entries(locales)) {
    for (const [key, value] of Object.entries(strings)) {
      assert.equal(typeof value, 'string', `${code}: ${key} is not a string`);
    }
  }
});

test('translations only use keys English has', () => {
  for (const [code, strings] of Object.entries(locales)) {
    const extra = Object.keys(strings).filter((k) => !(k in en));
    assert.deepEqual(extra, [], `${code} has keys English does not`);
  }
});

test('a translation keeps every {placeholder} of the English string', () => {
  for (const [code, strings] of Object.entries(locales)) {
    for (const [key, value] of Object.entries(strings)) {
      if (!value) continue; // untranslated: the page falls back to English
      assert.deepEqual(placeholders(value), placeholders(en[key]), `${code}: ${key}`);
    }
  }
});

test('every language names itself for the picker', () => {
  for (const [code, strings] of Object.entries(locales)) {
    assert.ok(strings['language.name'], `${code} has no language.name`);
  }
  assert.equal(locales.bn['language.name'], 'বাংলা');
});

test('Bengali translates every English string', () => {
  const missing = Object.keys(en).filter((k) => !locales.bn[k]);
  assert.deepEqual(missing, []);
});

test('the built page carries every locale (npm run build inlines src/locales)', () => {
  const html = readFileSync(new URL('../kanbanmd.html', import.meta.url), 'utf8');
  for (const strings of Object.values(locales)) {
    assert.ok(html.includes(strings['language.name']), `kanbanmd.html is missing ${strings['language.name']}; run npm run build`);
  }
  assert.ok(html.includes(locales.bn['draft.introTitle']), 'kanbanmd.html is missing the Bengali strings; run npm run build');
});

test('normalizeLanguageCode: browser tags and file names meet in one form', () => {
  assert.equal(normalizeLanguageCode('zh-CN'), 'zh_cn');
  assert.equal(normalizeLanguageCode('zh_CN'), 'zh_cn');
  assert.equal(normalizeLanguageCode(' bn '), 'bn');
  assert.equal(normalizeLanguageCode(undefined), '');
});

test('pickLanguage: the first browser language the page has, else English', () => {
  const have = ['bn', 'de', 'en', 'fr', 'zh_cn'];
  assert.equal(pickLanguage(['bn-BD', 'en-US'], have), 'bn');
  assert.equal(pickLanguage(['bn-IN'], have), 'bn');
  assert.equal(pickLanguage(['ja-JP', 'fr-CA', 'en'], have), 'fr', 'skips languages it has no strings for');
  assert.equal(pickLanguage(['ja', 'ko'], have), 'en');
  assert.equal(pickLanguage([], have), 'en');
  assert.equal(pickLanguage([undefined], have), 'en');
  assert.equal(pickLanguage('de-AT', have), 'de', 'a single tag works too');
});

test('pickLanguage: Chinese by region or by script finds zh_cn', () => {
  const have = ['en', 'zh_cn'];
  for (const tag of ['zh-CN', 'zh', 'zh-Hans', 'zh-SG']) assert.equal(pickLanguage([tag], have), 'zh_cn', tag);
});

test('pickLanguage: an exact region wins, a bare language finds a regional file', () => {
  const have = ['en', 'pt', 'pt_BR'];
  assert.equal(pickLanguage(['pt-BR'], have), 'pt_BR', 'returns the file name as it is');
  assert.equal(pickLanguage(['pt-PT'], have), 'pt');
  assert.equal(pickLanguage(['pt'], ['en', 'pt_BR']), 'pt_BR');
});

test('languageOptions: English first, then by name, labels from language.name', () => {
  const opts = languageOptions(locales);
  assert.deepEqual(opts[0], { value: 'en', label: 'English' });
  assert.deepEqual(opts.map((o) => o.value).sort(), Object.keys(locales).sort());
  assert.ok(opts.some((o) => o.value === 'bn' && o.label === 'বাংলা'));
  assert.deepEqual(languageOptions({ en: { 'language.name': 'English' }, xx: {} }),
    [{ value: 'en', label: 'English' }, { value: 'xx', label: 'xx' }], 'a file without a name shows its code');
});

test('htmlLang: the <html lang> value for a language code', () => {
  assert.equal(htmlLang('bn'), 'bn');
  assert.equal(htmlLang('zh_cn'), 'zh-CN');
  assert.equal(htmlLang('pt_BR'), 'pt-BR');
  assert.equal(htmlLang('zh_Hans'), 'zh-Hans');
});

// Language helpers for the page. The strings themselves live in src/locales/<code>.json, one flat
// JSON file per language, synced with the translation platform (see docs/translating.md); build.mjs
// inlines them into the page as `translations`.

// A locale file name (and the value kept in localStorage) as the page uses it: lower case, with
// "_" between language and region, so "zh-CN", "zh_CN" and "zh_cn" are all "zh_cn".
export function normalizeLanguageCode(tag) {
  return String(tag || '').trim().replace(/-/g, '_').toLowerCase();
}

// Weblate names Chinese by script, the browser by region: map one to the other so a browser set to
// zh-CN or zh-SG still finds a file a translator adds as zh_Hans.
const ALIASES = { zh_hans: 'zh_cn', zh_sg: 'zh_cn', zh: 'zh_cn' };

// The first of the browser's preferred languages (navigator.languages, best first) that the page has
// strings for. An exact match ("pt-BR" -> pt_br) wins over the bare language ("bn-BD" -> bn), and a
// bare language also finds a regional file ("pt" -> pt_br) when that is all there is. Falls back to
// English.
export function pickLanguage(preferred, available) {
  const have = new Map(available.map((code) => [normalizeLanguageCode(code), code]));
  const find = (c) => (have.has(c) ? c : have.has(ALIASES[c]) ? ALIASES[c] : undefined);
  for (const tag of [].concat(preferred || [])) {
    const code = normalizeLanguageCode(tag);
    if (!code) continue;
    const base = code.split('_')[0];
    const hit = find(code) ?? find(base) ?? [...have.keys()].find((c) => c.split('_')[0] === base);
    if (hit) return have.get(hit);
  }
  return have.get('en') ?? available[0] ?? 'en';
}

// Options for the language picker: English first, then the others by their own name. Each locale
// file names its language in its own script under `language.name`; a file without one shows its code.
export function languageOptions(translations) {
  const label = (code) => translations[code]?.['language.name'] || code;
  return Object.keys(translations)
    .sort((a, b) => (a === 'en' ? -1 : b === 'en' ? 1 : label(a).localeCompare(label(b), 'en')))
    .map((value) => ({ value, label: label(value) }));
}

// The `lang` attribute for <html>, so the browser picks fonts and line breaking for the script:
// "zh_cn" -> "zh-CN".
export function htmlLang(code) {
  const [lang, region] = normalizeLanguageCode(code).split('_');
  return region ? `${lang}-${region.length === 2 ? region.toUpperCase() : region[0].toUpperCase() + region.slice(1)}` : lang;
}

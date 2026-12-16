# Translating Kanban.md

Kanban.md's interface is available in English, Français, Deutsch, 简体中文 and বাংলা. Anyone can help improve these or add a new language, no coding needed.

## Translate in your browser

Translations are managed on [Hosted Weblate](https://hosted.weblate.org/projects/kanbanmd/), which hosts open-source projects for free.

1. Sign in to Weblate. A GitHub account works.
2. Open the Kanban.md project and pick your language, or choose **Start new translation** to add one.
3. Translate the strings. Weblate shows the English text, where the string is used, and any untranslated or outdated strings first.

Weblate sends your work to this repository as a pull request, so you never need to touch git. Once it is merged, the next build of the app and the website shows your translation.

### Tips for translators

- **Keep placeholders as they are.** `{name}`, `{count}`, `{folder}` and the like are replaced by the app. You can move them in the sentence, but do not translate or drop them. The tests check this.
- **Keep Markdown and code.** Text between backticks (`` `kanbanmd serve` ``, `` `# title` ``) and file names such as `kanban.md` stay in English. Keep `**bold**` markers around the same words.
- **`\n` is a line break** in confirmation dialogs. Keep the same number of them.
- **`language.name`** is the name of your language written in your language (for example *বাংলা*, *Deutsch*). It is what the language menu shows.
- **`markdown.*` strings** are written into a new `archive.md` file as its headings. Keep the leading `#`, `##` or `>`.
- A string you leave untranslated shows in English, so a partial translation is fine.

## Translate with a pull request

The strings live in [`src/locales/`](../src/locales/), one flat JSON file per language, named by its code (`bn.json`, `fr.json`, `zh_cn.json`). `en.json` is the source: every other file uses the same keys.

To add a language by hand, copy `en.json` to `<code>.json` (an ISO 639 code, with a region only when it matters, such as `pt_br.json`), translate the values, then run:

```bash
npm run build   # puts the strings in kanbanmd.html
npm test        # checks keys and placeholders
```

The app picks up every file in `src/locales/` on its own: the language menu lists it, and a browser set to that language opens in it.

## For developers: adding or changing a string

- Add the English string to `src/locales/en.json` and use it in the page with `t('section.key')`, with `{placeholders}` for values: `t('board.closed', { name })`.
- Only edit the English file. Translators update the others on Weblate; a missing key falls back to English.
- Changing the meaning of an English string? Give it a new key, so the old translations are not shown with the new meaning.
- Language detection, the language menu and `<html lang>` come from `core/i18n.js`, tested in `test/i18n.test.mjs`.

## For maintainers: the Weblate setup

The project is set up on Hosted Weblate's free **Libre** plan (public, open-source projects). The component settings:

| Setting | Value |
|---|---|
| Source code repository | `https://github.com/ashikahmad/Kanban.md.git` |
| Repository branch | `master` |
| Version control system | GitHub pull request |
| File format | JSON file |
| File mask | `src/locales/*.json` |
| Monolingual base language file | `src/locales/en.json` |
| Template for new translations | `src/locales/en.json` |
| Edit base file | Off (English is edited in the repository) |
| Language code style | Default based on the file format |

Add-ons: **Customize JSON output** (indent 2, sorting off, so diffs stay small) and **Cleanup translation files**. A GitHub webhook to `https://hosted.weblate.org/hooks/github/` (content type `application/json`, push events) lets Weblate pull new English strings as soon as they land on `master`.

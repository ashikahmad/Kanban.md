# Install Kanban.md as an app

The hosted app at [ashikahmad.github.io/Kanban.md/app/](https://ashikahmad.github.io/Kanban.md/app/) can be installed as an app (a PWA). It gets its own window, an icon in the dock, taskbar or home screen, and it opens without a network connection once it has been opened once. It is the same app as `kanbanmd.html`: your boards stay in your own folders, and nothing is uploaded.

## Install it

| Browser | How |
| --- | --- |
| Chrome, Edge (desktop) | Open the app, then click the install icon at the right of the address bar (or ⋮ menu → **Cast, save and share → Install page as app** in Chrome, **Apps → Install this site as an app** in Edge). |
| Safari (macOS 14 and later) | **File → Add to Dock**. |
| Safari (iPhone, iPad) | Share button → **Add to Home Screen**. |
| Chrome (Android) | ⋮ menu → **Add to home screen** or **Install app**. |
| Firefox (desktop) | No install. Keep a bookmark, or pin the tab. |

To remove it, uninstall it like any other app (in Chrome and Edge, from the app window's ⋮ menu). Your board files are not touched. Drafts live in the app's browser storage, so **Save as…** any draft you want to keep before you clear the site's data.

## What works offline

- The app itself: it is cached when you first open it, and a new version replaces the cached one the next time you open the app online.
- Folder boards: they are files on your disk, so you can edit them offline as usual (Chrome and Edge).
- Draft boards: they are kept in the browser.
- Boards from a web address (`?board=`) need the network. They are never cached.

The installed app and the browser tab share one origin, so they see the same open boards, recent list and drafts.

## Folder access

Installing changes nothing about permissions. In Chrome and Edge the app asks once for access to each folder you open. After a restart it may ask again: a lock beside the board in ☰ › **Open recent** means it will, and picking the board shows **Allow edit**. Chrome can also offer **Allow on every visit**, which keeps the access.

Firefox and Safari cannot write to a folder from a web page, installed or not. To edit a folder there, run `kanbanmd serve` in it (see [Firefox and Safari](getting-started.md#firefox-and-safari)). The page it opens on `127.0.0.1` is the same app, editing that folder, but it is not the installed app.

## Using the installed app with AI agents

The app and your agents work on the same files. They never talk to each other:

- **You** edit the board in the app. It saves into `board/kanban.md` in your project folder and picks up changes made by others every couple of seconds.
- **Agents** read and change the board through the MCP server or the `kanbanmd` CLI, which edit those same files in small, merge-safe steps.

The app does not start or host the MCP server, and installing it does not set anything up for agents. Your assistant starts the MCP server itself, from the configuration in your project. Set that up once per project, from a terminal in the project folder:

```bash
npx -y @ashikahmad/kanbanmd init          # MCP config, the skill and agent instructions (asks which agents)
# or, for Claude Code only, just the MCP server:
claude mcp add kanban -- npx -y @ashikahmad/kanbanmd mcp
```

Then open the project's `board/` folder in the app. When an agent moves a card, you see it within a couple of seconds, and your edits merge with its own. See [Working with AI agents](ai-agents.md) for the agents that `init` supports, the tools and the workflow.

The CLI and the MCP server need Node.js 18 or later. They work on files only, so they cannot see a draft board until you **Save as…** it into a folder.

## Hosting it yourself

The app needs HTTPS (or `localhost`) to be installable and to use the folder picker. GitHub Pages serves this project's site over HTTPS. To host your own copy:

1. `npm ci && npm run build && npm run build:site`
2. Publish the `site/` folder on any static HTTPS host (GitHub Pages, Netlify, Cloudflare Pages, your own server). `site/app/` is the app with its manifest, icons and service worker (`sw.js`), and works at any base path.

For a fork on GitHub, the workflow in `.github/workflows/pages.yml` does this on every push to `master`: enable **Settings → Pages → Source: GitHub Actions**. Every Pages site under one account shares the origin `<user>.github.io`, so they share browser storage too. Use a custom domain if you want the app kept apart from your other Pages sites.

`kanbanmd.html` on its own (opened from disk, or served by `kanbanmd serve`) is not installable. It works the same way otherwise.

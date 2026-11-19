# Habitude Checklist — Obsidian Plugin

A 7-day habit checklist for Obsidian: add habits, check off today in one tap, track streaks and weekly completion rates, and open a weekly review. Everything in the checklist works without AI, an account or an API key. Markdown-native — your data lives in your vault as plain markdown.

## Screenshots

![Checklist view](assets/checklist.png)

*The 7-day checklist grid next to your plain-Markdown habit data. Click a cell to toggle — streaks and weekly rates update live:*

![Checklist demo](assets/demo.gif)

## Data layout (in your vault)

Under the configured data folder (default `Habitude/`):

```
Habitude/
  Habits.md            # habit registry, one "## <id>" section per habit
  Log/
    2026-09-15.md      # daily log: "- [x] morning-run <!-- Morning run -->"
```

Both files are human-readable and hand-editable. The plugin re-reads them on every render (and on vault `modify` events), so edits you make directly in the notes are picked up automatically.

## Features

- **Checklist view** (ribbon icon, or command *Open checklist*): habits × 7-day grid, click a cell to toggle. Week navigation (‹ ›) with a *This week* button to come back, per-habit streak (🔥) and weekly %. The grid fits a narrow side pane without sideways scrolling.
- **Today card**: shows how many of today's habits are done and asks about the next one; *Done* checks it off for today. It is worked out locally from your checks — no AI and no network.
- **First run**: an empty checklist offers six starter habits you can add with one tap, or type your own.
- **Add habits** inline; **archive** via the ⋯ menu next to the habit name.
- **Progress graphs** (in the checklist view): per-habit 30-day history strip and trailing 8-week completion bars, rendered locally as SVG — no network involved.
- **Share progress** (button in the checklist view, opt-in): posts aggregate statistics to `https://habitude.ai/api/share` and copies a `https://habitude.ai/s/<id>` link. Only runs when you click it.
- **Weekly review** (command *Open weekly review* or the button in the view): per-habit completion bars, total checks.
- **Command** *Toggle today for a habit*: quick toggle from the command palette.
- **Status bar**: today's progress (`✓ 3/5 today`).
- **Settings** (`Settings → Habitude checklist`): checklist options first (data folder, week start day, checkmark color), then the optional AI coach (provider, API key, model, base URL, coach language), then the Habitude app (export, website, suggestions).
- **Explore Habitude**: a local overview lists what Habitude does beyond this plugin, each item marked *Available now* or *In preparation*, and separates the free plugin from planned Habitude Sync and Plus services. Compare monthly and annual USD totals before choosing to visit the website. Open it from a contextual suggestion, settings, or the command *Explore Habitude*.
- **Optional app suggestions**: a small, dismissible card appears only at a moment that raises a question — when a run of three or more days has paused, in a week with three or more checks, after a weekly review with checks, or alongside the BYOK setup. A new or barely used checklist shows none. *Hide app suggestions* saves a global preference; restore it with **Settings → Habitude checklist → Show Habitude suggestions**. Manual discovery remains available. Changing this preference preserves unfinished habit, API-key, and chat inputs.

## Optional: AI coach

The checklist never needs it. If you want to talk your habits over, the coach (command *Open AI coach*; a ribbon icon appears once the coach is set up) chats with a model that sees your streaks, weekly rates and weekday patterns as statistics.

![AI coach](assets/coach.png)

- **With a model on your computer, no key**: on desktop, *Find local models* lists the chat models in Ollama or LM Studio and starts with one click.
- **With your own API key**: Gemini, OpenAI, Claude or OpenRouter. Your provider may charge for usage.

## Habitude app, web, and planned paid services

**The plugin remains free and works without a Habitude account or subscription.** Local checklists, graphs, reviews, Markdown access, and BYOK coaching are independent of Habitude's planned subscriptions. Your selected AI provider can charge separately for BYOK usage.

The local overview previews the approved launch plans below. **Sync and Plus are planned and are not on sale.** The plugin has no Habitude sign-in, checkout, paid entitlement, or automatic Obsidian-to-Habitude sync. Version 0.5.0 adds a local JSON export for Habitude's manual importer. See the manual transfer guide ([English](docs/obsidian-transfer.en.md), [한국어](docs/obsidian-transfer.md)) for the supported format and separate app flow.

| Plan | Monthly USD | Annual USD total | Planned service allocation |
| --- | ---: | ---: | --- |
| Free | $0 | $0 | The independently usable local plugin |
| Sync | $2.99 | $29.99 | Habitude app cloud sync, 10 GiB cloud storage, up to 2 supported automatic sources |
| Plus | $6.99 | $59.99 | Sync capabilities, 50 GiB total cloud storage, up to 5 sources total, 200 weighted AI/advanced-analysis credits per month |

200 weighted credits does not mean 200 messages. Supported sources, credit costs, taxes, refunds, and final billing conditions must be disclosed before sale. Cloud storage limits do not limit your local vault. App cloud sync does not mean the Obsidian plugin can sync with the app.

**Service status:** local habit export and manual import are separate from the planned paid services. Public web access does not activate a subscription, cloud sync, or managed AI. Sync and Plus require further service and billing work before sale. See the [product and conversion plan (Korean)](docs/product-and-conversion-plan.ko.md) for the app journey, import, checkout, entitlement, cancellation, and release requirements.

## Local habit export

Run *Export habits for Habitude* or use **Settings → Habitude checklist → Move your habits to Habitude**. Review counts and dates, then explicitly save JSON under your data folder’s `Exports/` directory. Archived habits and recorded false states are preserved. Originals stay intact. No account or upload is involved; notes, keys, settings, and chats are excluded. Import the file on the Habitude web under **Settings → Import from Obsidian**; the export dialog and the saved notice link to the steps on habitude.ai.

## Privacy

- **Checklist: fully local.** Habit tracking never calls any API, opens no connections, and holds no credentials. Your habits live in your vault as plain Markdown.
- **Progress graphs: fully local.** Rendered in the app from your check data as SVG. No network involved.
- **Share progress: explicit opt-in.** Only aggregate statistics (habit titles, streaks, completion rates) are ever transmitted — never your note contents. The payload is `{version, pluginVersion, generatedAt, stats: {habits: [{title, streak, weekRate}]}}` posted to `https://habitude.ai/api/share`; nothing is sent unless you click the button.
- **Clipboard: write-only, on your tap.** The only clipboard access is writing the share link to your clipboard right after you press *Share progress*; the plugin never reads your clipboard.
- **AI coach: opt-in BYOK.** The coach only activates if you pick a provider and — for cloud providers — paste your own API key. Provider charges and access conditions apply. The key is stored in this vault's plugin settings, and requests go **directly to the provider you selected** — never to Habitude servers. Each message carries your habit titles and *statistics* (streaks, rates, patterns), plus the chat text you enter, never unrelated raw note contents. Local providers (Ollama, LM Studio) need no key at all.
- **Finding local models: only when you click.** *Find local models* on the coach setup screen runs only when you click it and asks only `localhost:11434` (Ollama) and `localhost:1234` (LM Studio) for their model lists. Nothing else is requested and nothing about your habits is sent.
- **Habitude promotion: local and optional.** Suggestions stay inside the plugin's own interface, can be hidden permanently, and make no network requests. Which one to show is decided from your local check history; that decision is not recorded or sent anywhere. Opening the overview or switching its billing period is entirely local. Only links you select open the website in your browser: *Visit Habitude website* in the overview, and the import steps link after an export. They open `https://habitude.ai/en` or `https://habitude.ai/ko` to match Obsidian's language.
- **Fixed source information on website links.** Links include only `utm_source=obsidian`, `utm_medium=plugin`, `utm_campaign=companion`, a fixed UI location (`checklist`, `coach`, `review`, `settings`, `command`, or `export`), and a fixed intent (`explore`, or `import` on the export link, which also opens the page at `#obsidian-import`). No habit information, statistics, vault/device identifiers, credentials, or chat text are included. No analytics SDKs, impression counters, click events, beacons, prefetching, or background requests are added. The browser makes an ordinary page request; the website applies its own [privacy policy](https://habitude.ai/en/privacy). Website visits are not a count of plugin users or installs.

**Credential storage limitation:** existing BYOK keys are stored in this vault's plugin `data.json`, not in an encrypted operating-system credential store. Vault configuration sync, backups, or other plugins may be able to access that file. Never include it in exports or shared archives. The new Habitude overview never reads or sends keys.

## Development

```bash
npm install
npm run dev      # watch mode
npm run build    # production: tsc + esbuild → main.js
```

Manual test install: copy `main.js`, `manifest.json`, `styles.css` into `<Vault>/.obsidian/plugins/habitude-checklist/`, reload Obsidian, enable under **Settings → Community plugins**.

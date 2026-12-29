# Habitude Checklist

A 7-day habit checklist for Obsidian: add habits, check off today in one tap, track streaks and weekly completion rates, and review your week. Your data lives in your vault as plain Markdown, with no AI, account, or API key required.

## Install

Open **Settings → Community plugins → Browse**, search for **"Habitude Checklist"**, install it, and enable it.

![Checklist view](assets/checklist.png)

Click any cell in the 7-day grid to toggle it; streaks and weekly rates update live:

![Checklist demo](assets/demo.gif)

## Checklist

Open the grid from the ribbon icon or *Open checklist*. It fits a narrow side pane without horizontal scrolling and includes week navigation (`‹ ›`), *This week*, streaks (`🔥`), and weekly percentages.

- The Today card shows daily progress and prompts the next habit (*Done* checks it off). An empty checklist offers six starter habits or lets you type your own. Add habits inline and archive from `⋯`.
- Progress graphs show a 30-day strip and 8-week completion bars for each habit.
- *Open weekly review* (or the button in the view) shows per-habit completion bars and total checks.
- *Share progress* posts aggregate stats and copies a share link.
- *Toggle today for a habit* toggles from the command palette; the status bar shows today's count (`✓ 3/5 today`).
- **Settings → Habitude checklist** puts checklist options first (data folder, week start day, checkmark color), then the optional AI coach (provider, API key, model, base URL, coach language), then Habitude app options (export, website, suggestions).

## Vault files

Under your data folder (default `Habitude/`):

```
Habitude/
  Habits.md            # one "## <id>" section per habit
  Log/
    2026-09-15.md      # "- [x] morning-run <!-- Morning run -->"
```

Both files are plain Markdown you can edit by hand. The plugin re-reads them on render and on vault `modify` events.

## Habitude app

This plugin is free and works alone, with no Habitude account, sign-in, checkout, or automatic sync. [Habitude](https://habitude.ai) is a separate journal and habit app on the web. Its paid plans, Sync ($2.99/month or $29.99/year) and Plus ($6.99/month or $59.99/year) are in preparation and not on sale. You can preview them inside Obsidian via *Explore Habitude* or dismissible suggestions (*Hide app suggestions* turns them all off; restore under **Settings → Habitude checklist → Show Habitude suggestions**).

To move habits manually, run *Export habits for Habitude* or **Settings → Habitude checklist → Move your habits to Habitude** to save JSON under `Exports/` in your data folder. Export preserves archived habits and recorded false states, leaves vault files intact, and excludes notes, keys, settings, and chats. Import the file on [habitude.ai](https://habitude.ai) under **Settings → Import from Obsidian** (guides: [English](docs/obsidian-transfer.en.md), [한국어](docs/obsidian-transfer.md)).

## AI coach (optional)

The checklist never needs AI. If you want to talk over your habits, run *Open AI coach* (a ribbon icon appears once set up) to chat with a model that sees your streaks, weekly rates, and weekday patterns as stats.

![AI coach](assets/coach.png)

On desktop, *Find local models* detects chat models in Ollama or LM Studio with no key. Or use your own API key with Gemini, OpenAI, Claude, or OpenRouter (your provider may charge for usage).

## Privacy

- Checklist tracking, the Today card, weekly review, SVG progress graphs, and habit export run offline in Obsidian with no network calls, accounts, or credentials.
- *Share progress* runs only when clicked. It posts `{version, pluginVersion, generatedAt, stats: {habits: [{title, streak, weekRate}]}}` to `https://habitude.ai/api/share` (never note contents) and writes the returned `https://habitude.ai/s/<id>` URL to your clipboard. Clipboard access is write-only; the plugin never reads it.
- The AI coach stays off until you choose a provider. Cloud requests go directly to your chosen provider, never to Habitude servers, sending habit titles, stats (streaks, rates, patterns), and your chat text (never unrelated raw notes). Ollama and LM Studio need no key. *Find local models* runs only on click and queries only `localhost:11434` (Ollama) and `localhost:1234` (LM Studio) for model lists, sending no habit data.
- Cloud API keys are stored in the vault's plugin `data.json`, not an encrypted OS credential store. Vault sync, backups, or other plugins may read that file, so keep it out of exports and shared archives. *Explore Habitude* never reads or sends keys.
- App suggestions, *Explore Habitude*, and billing-period toggles stay offline inside the plugin. Which suggestion to show is computed from your check history without being recorded or sent, and toggling suggestions preserves unfinished habit, API-key, and chat inputs.
- Website links (*Visit Habitude website* and the export import link) open only when clicked, targeting `https://habitude.ai/en` or `https://habitude.ai/ko` to match Obsidian's language. They carry only `utm_source=obsidian`, `utm_medium=plugin`, `utm_campaign=companion`, a fixed UI location (`checklist`, `coach`, `review`, `settings`, `command`, or `export`), and a fixed intent (`explore`, or `import` with `#obsidian-import` on export links). No habit data, stats, vault or device IDs, credentials, or chat text are included, and there are no analytics SDKs, impression counters, click events, beacons, prefetching, or background requests. Visiting the site is a normal browser request covered by Habitude's [privacy policy](https://habitude.ai/en/privacy); site visits do not count plugin users or installs.

## Development

```bash
npm install
npm run dev      # watch mode
npm run build    # production: tsc + esbuild → main.js
```

Manual test install: copy `main.js`, `manifest.json`, and `styles.css` into `<Vault>/.obsidian/plugins/habitude-checklist/`, reload Obsidian, and enable under **Settings → Community plugins**.

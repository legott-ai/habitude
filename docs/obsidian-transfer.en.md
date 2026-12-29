# Moving your habits from Obsidian to Habitude

[한국어](obsidian-transfer.md)

Needs plugin 0.5.0 or later. Moving habits by hand is free and separate from any paid plan.

## Steps

1. Open the Obsidian command palette and run **Export habits for Habitude**. You can also get there from Settings: **Move your habits to Habitude → Preview export**.
2. Check the counts (habits, archived habits, daily records) and the date range. Nothing is written or uploaded while you preview.
3. Click **Save JSON in vault**. The plugin saves a copy in `Exports/` inside your data folder. Your `Habits.md`, your `Log/` folder and earlier exports stay as they are.
4. On the Habitude web, go to **Settings → Import from Obsidian** and pick the JSON file. The same steps are on [habitude.ai](https://habitude.ai/en#obsidian-import), and from 0.6.0 the export dialog links there.
5. Look over the preview in the app, then import. After that, the two stay separate: changes in one don't show up in the other.

The manual move costs nothing and doesn't use subscription, AI credit or automatic-source allowances. The app won't import into cloud storage tied to an account. Whether imported data can sync to the cloud later depends on what the app supports then; importing never turns on a cloud connection or upload by itself.

## What the file holds

The example file [obsidian-export-v1.json](fixtures/obsidian-export-v1.json) uses made-up data, and the app's contract tests read the same file.

| Field | What it holds |
|---|---|
| `format`, `version` | `habitude-obsidian-export` and the number `1` |
| `pluginVersion`, `exportedAt` | The plugin version and the UTC time the file was made |
| `habits` | ID, title, the calendar date it was created, the `daily` schedule, and whether it is archived |
| `checks` | Calendar date, habit ID, and an explicit true or false |

Archived habits come with their past checks, including the days marked false. A day with no record stays empty; it isn't turned into false. Dates aren't shifted for time zones, and a habit isn't merged with an app habit that happens to have the same name. Importing the same content twice adds nothing, even if the file was made at a different time or lists things in another order. If a later export differs, the app shows it as a separate copy first.

The file leaves out API keys, settings, coach conversations, journal and note text, attachments and every other vault file. Habit names can still be personal, so keep the JSON somewhere private. It isn't a full vault backup: notes you typed by hand into the Markdown files aren't carried over.

Limits: 10 MiB of UTF-8 JSON, 5,000 habits and 100,000 check states. If the file has a bad date, a repeated ID or state, a check for a habit that isn't listed, a schedule the app doesn't support, or missing required fields, the import stops and tells you what to fix in the source. If the file changes while it is being read, you're asked to preview again.

Before it applies anything, the app saves what it needs to undo the import. A failed or interrupted import is rolled back. If you've edited things since, undo is refused so it can't overwrite your edits. Picking files on real iOS and Android devices, signed apps and public releases are checked separately.

Product and release conditions are in the [detailed design document (Korean)](product-and-conversion-plan.ko.md).

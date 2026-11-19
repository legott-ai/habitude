# Moving habits from Obsidian to Habitude by hand

[한국어](obsidian-transfer.md)

Plugin 0.5.0 or later. Manual transfer is separate from paid services.

## Steps

1. In the Obsidian command palette, choose **Export habits for Habitude**. You can also open it from **Move your habits to Habitude → Preview export** in Settings.
2. Check the number of habits, archived habits and daily records, and the date range. The preview writes and uploads nothing.
3. Choose **Save JSON in vault**. A copy is created in `Exports/` under your data folder. It does not overwrite the original `Habits.md`, `Log/`, or any previous export.
4. On the Habitude web, choose **Settings → Import from Obsidian** and select the JSON file. The import steps are also on [habitude.ai](https://habitude.ai/en#obsidian-import). From 0.6.0, the export dialog links to them.
5. Review the preview in the app, then import. Later changes in either product do not carry over automatically.

Manual transfer is free and has nothing to do with subscriptions, AI credits or automatic-source limits. Importing into cloud storage linked to an account is refused. Connecting imported data to the cloud later depends on what the app supports at that time. The transfer itself starts no cloud connection or upload.

## File contract and preservation

The synthetic example [obsidian-export-v1.json](fixtures/obsidian-export-v1.json) is also used in the app's contract tests.

| Field | Content |
|---|---|
| `format`, `version` | `habitude-obsidian-export`, numeric `1` |
| `pluginVersion`, `exportedAt` | Plugin version, UTC ISO creation time |
| `habits` | ID, title, calendar creation date, `daily` schedule, archived state |
| `checks` | Calendar date, habit ID, explicit true/false |

The file includes past records and false states of archived habits. A missing record is not turned into false. Dates are not shifted by timezone conversion, and habits are not merged with same-named app habits. Identical content is not added again even if the creation time or array order differs. A changed snapshot is offered as a separate copy first.

API keys, settings, conversations, journal/note text, attachments, and other vault files are excluded. Habit names may contain personal content, so keep the JSON private. This is not a full vault backup that preserves arbitrary notes added to the Markdown.

Limits: 10 MiB UTF-8 JSON, 5,000 habits, 100,000 check states. Invalid dates, duplicate IDs or states, unregistered habits, unsupported schedules, and missing required metadata cause the process to stop and direct you to fix the source. If a file changes while being read, you are asked to preview again.

Before applying an import, the app saves recovery data. A failed or interrupted import is rolled back. If you have edited since, undo is refused so it does not overwrite your edits. File selection on real iOS and Android devices, signed apps and public release are verified separately.

Product and release conditions follow the [detailed design document (Korean)](product-and-conversion-plan.ko.md).

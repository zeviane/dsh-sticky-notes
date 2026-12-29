English | [简体中文](README.zh.md)

# Sticky notes for DeepSeek Harness

A sticky-note wall in the DeepSeek Harness sidebar. Open **Sticky notes** from the left sidebar, write an idea into the composer, and keep it on the wall.

Notes are owned by the Host and stored through DeepSeek Harness's storage-domain service, so they survive page reloads and restarts of the Harness.

## Features

- Quick capture from the composer with `Ctrl/⌘ + Enter`.
- Edit a note in place; changes save when the field loses focus or on `Ctrl/⌘ + Enter`.
- Five note colors, search, inline delete confirmation, and timestamps.
- A `sticky_notes` agent tool with `list`, `create`, `update`, and `delete` actions over the same notes.
- Bilingual UI text for English and Chinese, following the Harness locale.
- No build step, no runtime npm dependencies, and no external network requests.

## Install

Requires DeepSeek Harness `0.2.2-rc.1` or later (`0.2.x` or `0.4.x`). Tested with `0.2.2-rc.1` and `0.4.0-rc.2`.

Install this repository as a bundle. In the DSH Plugin Manager use the install spec

```text
github:zeviane/dsh-sticky-notes
```

For a CLI-managed profile, the equivalent command is

```text
dsh plugin --profile <profile> add github:zeviane/dsh-sticky-notes
```

After installation, **Sticky notes** appears in the left sidebar. Select it to open the wall.

## Use

- The composer at the top of the wall creates a new note.
- A note's text is editable directly in its card. Leaving the field or pressing `Ctrl/⌘ + Enter` saves it; `Esc` discards the current edit.
- The swatches change a note's color. The **Delete** button asks for confirmation inside the card.
- Once there is at least one note, the search field filters the wall.
- The sidebar entry is available without selecting a Session, so the wall can be opened at any time.

The `sticky_notes` tool accepts:

| Action | Arguments | Result |
| --- | --- | --- |
| `list` | `query` (optional), `limit` (1–100, default 20) | Matching notes and the total count |
| `create` | `text`, `color` (optional, default `amber`) | The created note |
| `update` | `id`, `text` and/or `color` | The updated note |
| `delete` | `id` | The deleted note id |

## Data

Notes are stored in the Host storage domain `sticky_notes_wall`, table `notes`, using the profile's configured storage backend. With the default desktop profile, the JSON file is:

- Windows: `%USERPROFILE%\.dsh\storages\sticky_notes_wall.json`
- macOS / Linux: `~/.dsh/storages/sticky_notes_wall.json`

The exact path follows the profile's storage-domain configuration. The file is plain JSON and can be copied to back up or move notes between machines. Notes are local to that Harness home; they are not tied to the DeepSeek account and are not cloud-synced.

## Compatibility

- DeepSeek Harness `>=0.2.2-rc.1 <0.3.0 || >=0.4.0-rc.2 <0.5.0`
- The Host uses the `storageDomain`, `webServer`, and optional `tools` services provided by the base composition.
- The browser half registers into `sidebar.panellist` and `main`, and uses only the `react` module supplied by the Harness shell.

## Development

There is no build step. The package is plain JavaScript:

- `index.js` — Host half: storage domain, same-origin JSON route, and the `sticky_notes` tool.
- `client.js` — Web UI: sidebar icon, main panel, locale dictionaries, and styles.
- `cordis.patch.yml` — the single Host row inserted by the bundle.
- `locale/en.json`, `locale/zh.json` — Plugin Manager display metadata.
- `market/awesome-dsh-plugin/` — the catalog submission entry, ready to copy into the registry repository.

Check the JavaScript syntax with:

```text
node --check index.js
node --check client.js
```

See [PUBLISHING.md](PUBLISHING.md) for the plugin-market submission steps.

## License

MIT © 2026 zeviane

# ⚡ OpenCode Go Usage

[![Build](https://img.shields.io/github/actions/workflow/status/Brov3r/opencode-go-usage/release.yml?branch=main&label=build)](https://github.com/Brov3r/opencode-go-usage/actions/workflows/release.yml)
[![GitHub Release](https://img.shields.io/github/v/release/Brov3r/opencode-go-usage?label=release)](https://github.com/Brov3r/opencode-go-usage/releases/latest)
[![npm](https://img.shields.io/npm/v/@brov3r/opencode-go-usage?label=npm)](https://www.npmjs.com/package/@brov3r/opencode-go-usage)
[![MIT License](https://img.shields.io/badge/license-MIT-15803d)](LICENSE)
[![OpenCode V2](https://img.shields.io/badge/OpenCode-V2-18181b)](https://opencode.ai/docs/)
[![TUI plugin](https://img.shields.io/badge/plugin-TUI-7c3aed)](https://opencode.ai/docs/build/plugins/cli/)

Track your **5-hour, weekly and monthly** OpenCode Go allowances in the OpenCode V2 terminal sidebar. Compare usage with elapsed time and see how much you can use per hour or day until the next reset.

This plugin is based on [opencode-go-usage-limits](https://github.com/987poiuytrewq/opencode-go-usage-limits).

## 🎬 Demo

![OpenCode Go Limits showing three usage windows, target bars and remaining budgets](assets/preview.png)

## 📦 Installation

You need OpenCode V2 and a workspace with an active Go subscription. Tested with OpenCode 2.5.1.

### 🚀 Install from npm

If you already use a local copy or another Go limits plugin, remove its configuration entry first to avoid duplicate panels. Then run:

```sh
opencode plugin add @brov3r/opencode-go-usage@latest
```

OpenCode installs the [npm package](https://www.npmjs.com/package/@brov3r/opencode-go-usage) globally and keeps it up to date. To pin a release, replace `@latest` with `@0.1.0`.

If npm returns `404` for the package archive, install the same release directly from its GitHub tag instead:

```sh
opencode plugin add "github:Brov3r/opencode-go-usage#v0.1.0"
```

### ⚙️ Manual configuration

Instead of running the command, add the package to the existing `plugins` array in `~/.config/opencode/cli.json`. This plugin runs only in the terminal.

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": ["@brov3r/opencode-go-usage@latest"]
}
```

For a local installation, clone this repository to `~/.config/opencode/opencode-go-usage` and use `"./opencode-go-usage"` in place of the npm package name.

Open a session with the sidebar visible. No separate API key is required.

## 📊 Reading the panel

- **Used** is the percentage spent in the current window. **Target** is the percentage of time elapsed. The difference is shown in percentage points (`pp`).
- Green means usage is on or below target. Yellow means up to 5 pp over target. Red means more than 5 pp over target or a limit has been reached.
- **Limit in** estimates when the allowance will run out if the current average rate continues. It appears when you are on track to run out before the reset.
- **Budget** divides the remaining allowance by the time left. Daily and hourly values express the same rate as a percentage of the full allowance.

Click the heading to collapse the panel to the lowest remaining percentage. Switching tabs reuses the latest data. A yellow warning shows the age of saved data if a refresh fails or two refresh intervals pass without an update.

The plugin reads OpenCode's `experimental.usage.limits` API once per minute by default. Monthly pacing is approximate: the API provides the reset date, so the plugin estimates the start one calendar month earlier.

## 🛠️ Development

Run `npm test` with Node.js 22 or later. The tests use Node's built-in test runner and require no account.

## 📄 License

Distributed under the [MIT License](LICENSE).

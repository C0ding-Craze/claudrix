<div align="center">

<img src="assets/logo.svg" width="88" alt="">

# Claudrix

**Know your Claude limits before you hit them.**

A small, movable bar for claude.ai that shows your usage, context size and cache timer.

<a href="../../releases/latest/download/claudrix-extension.zip"><img src="assets/download.svg" width="204" height="44" alt="Download the latest release of Claudrix"></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/requirements-dark.svg">
  <img src="assets/requirements-light.svg" alt="Chrome 111+, Edge 111+, Firefox 128+, no dependencies">
</picture>

[Features](#features) &nbsp;·&nbsp; [Install](#install) &nbsp;·&nbsp; [Usage](#usage) &nbsp;·&nbsp; [Privacy](#privacy) &nbsp;·&nbsp; [FAQ](#faq)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/screenshot-dark.png">
  <img src="docs/images/screenshot-light.png" width="580" alt="The Claudrix bar and details panel above the claude.ai message box">
</picture>

<sub>Shown with sample data</sub>

</div>

## Features

| Feature | What you get |
|:--|:--|
| **Usage limits** | Your 5-hour session and 7-day limits, with live reset countdowns |
| **Context size** | An estimate of how full the chat is, with a warning at 80% |
| **Cache timer** | The time left on the 5-minute prompt cache, while continuing is cheaper |
| **Chat export** | Copy or download a chat as Markdown to continue elsewhere |
| **Flexible layout** | Move it, resize it or shrink it to a ring, in light or dark theme |

## Compact mode

When you want more room, shrink the bar to a ring that still shows both limits.

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/compact-dark.png">
  <img src="docs/images/compact-light.png" width="560" alt="The full Claudrix bar, and compact mode as a small ring beside the message box. The outer ring is the session limit, the inner ring is the weekly limit, and the number is the session percentage.">
</picture>
</div>

**Double-click** the bar to shrink it. Double-click the ring to bring the bar back.

## Install

### 1. Download

Get [**claudrix-extension.zip**](../../releases/latest/download/claudrix-extension.zip). Don’t use GitHub’s “Source code” downloads, which can’t be installed this way.

### 2. Add to your browser

<details open>
<summary><b>Chrome or Edge</b></summary>
<br>

1. Open `chrome://extensions` or `edge://extensions`.
2. Turn on **Developer mode** and leave it on.
3. Drag the zip file onto the page. Don’t unzip it.

The browser keeps its own copy, so you can then move or delete the zip. To update, drag the newer zip onto the same page.

If dropping the zip does nothing, unzip it, click **Load unpacked** and select the folder that contains `manifest.json`. Keep that folder where it is.

</details>

<details>
<summary><b>Firefox</b></summary>
<br>

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select the zip file.

Firefox removes temporary add-ons when it restarts.

</details>

### 3. Start using it

Open or reload [claude.ai](https://claude.ai). The bar appears above the message box.

## Usage

| Action | How |
|:--|:--|
| See details | Click the bar or ring |
| Move | Drag **⋮⋮**, or drag the ring |
| Snap back into place | Drag it close to the message box |
| Resize | Drag the right edge of the bar |
| Switch compact mode | Double-click the bar or ring |
| Stop it fading when idle | Open details and turn off **Fade when idle** |

## Privacy

**Your data stays with you.** Claudrix talks only to claude.ai. It has no servers, analytics or tracking, and saves only your settings and last usage reading in your browser.

## FAQ

<details>
<summary><b>Why does it say “Send a message to see your usage”?</b></summary>
<br>

Send any message on claude.ai. The numbers appear once Claude replies.

</details>

<details>
<summary><b>How accurate is the context size?</b></summary>
<br>

It’s an estimate. It doesn’t include the system prompt, memory or project files.

</details>

<details>
<summary><b>Does an export include images and files?</b></summary>
<br>

It includes text extracted from attachments. Images and binary files are listed by name only.

</details>

## Support

- **Bugs and ideas:** [open an issue](../../issues/new). For bugs, include your browser, its version and your Claudrix version.
- **Security:** don’t report vulnerabilities in a public issue. Open the repository’s **Security** tab and select **Report a vulnerability**. Leave out chat content, cookies and account details. Only the latest release is supported.

---

<div align="center">

[License](LICENSE) &nbsp;·&nbsp; [Changelog](CHANGELOG.md)

<sub>Claudrix is an unofficial project, not affiliated with or endorsed by Anthropic.</sub>

</div>
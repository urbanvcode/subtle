# Changelog

All notable changes to Subtle are listed here. Versions follow [Semantic Versioning](https://semver.org/);
the format is based on [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

## [0.17.0] - 2026-11-29

### Added
- **A light on the Subtle icon** in the browser's toolbar shows what Subtle is doing: **red** = the Subtle app
  isn't running, **yellow** = ready (standby), **blinking green** = starting (connecting, loading the model),
  **green** = subtitles on. Hover the icon for the same in words.
- **On/off switch** at the top of the extension popup. Off: Subtle does nothing (no subtitles, auto-start, page
  translation or shortcuts), translated pages go back to the original, the Subtle app closes, and nothing
  starts it again until you switch Subtle on. The icon turns grey while it is off.

### Changed
- The **ON** and **AUTO** badges on the icon are replaced by the light; the badge now only shows **!** for an
  error and **▶** when a protected video needs one click.

## [0.16.0] - 2026-11-28

### Added
- **Translate page to** in the extension popup translates the web page you are on with Subtle's own
  translator, on this PC. Click it again to see the original. The language is remembered per site, and
  there is a keyboard shortcut you can set in the browser.
- **Auto-translate pages** (a switch in the popup) translates pages in another language as they open, into
  the language picked for that site; it can be turned off for single sites.
- Translation covers what is on screen first and the rest as you scroll, new content as it appears, pages
  that change without reloading, frames, placeholders, tooltips, picture descriptions and dropdown choices.
  Text that is already in the wanted language is left alone.
- A tab you translated by hand keeps translating the pages you go on to, until you press **Show original**
  or close the tab (auto-translate need not be on).

## [0.15.0] - 2026-11-12

### Added
- **Subtle app** in the extension starts Subtle with one click when it isn't running, with no question from
  the browser: Subtle registers a small helper with Chrome, Edge, Brave, Chromium and Firefox (native
  messaging, per user, no admin rights; only Subtle's own extension may use it). Without it (Linux, macOS,
  or before Subtle has started once) the extension falls back to the subtle:// start page.

### Changed
- **Check for updates** in the extension works while Subtle isn't running: it asks GitHub itself, and a
  newer version is offered with a **Start Subtle** button (installing needs Subtle, which replaces its
  own files).

## [0.14.2] - 2026-11-12

### Fixed
- **Subtle app** in the extension now really starts Subtle when it isn't running: browsers ignored the
  start page's own attempt to open Subtle (it wasn't right after a click), so the page asks the browser
  to open it instead, and has a **Start Subtle** button as well.

## [0.14.1] - 2026-11-12

### Fixed
- The extension's **Subtle app** button starts Subtle when it isn't running (Windows): Subtle registers a
  `subtle://` link for this, and the browser asks once whether to open it. A page waits until Subtle
  answers, brings its window up and closes itself. Before, the button silently did nothing.
- **Update now** in the Subtle window shows right away that the update started (the button could look
  unchanged for a moment, so it felt like the click did nothing).
- Fullscreen video in a subtitled tab asks again for the whole screen if the browser window didn't follow
  the first time.

## [0.14.0] - 2026-11-12

### Added
- The Any app preview is your screen in miniature: its real shape, with the subtitles at true scale. In it,
  as on the screen box: drag to move (hold **Shift** to keep them centred), drag the left or right edge for
  the line width, use the mouse wheel for the text size.
- **Reset position**, **Reset style** and **Reset everything** buttons.

### Fixed
- **Original line size** could not be picked while the original line was off; picking a size now also
  shows the original line.
- A refresh of the page during a drag in the preview could put the subtitles back where they were.

## [0.13.1] - 2026-11-12

### Fixed
- **Move on screen** works: the box could not be dragged, and double-click or Enter did nothing, because
  Windows kept the subtitles click-through. The box is now a window of its own.

### Added
- While moving: drag the box's left or right edge to change the line width, and use the mouse wheel for
  the text size. Subtitles that are running show live in the box.

## [0.13.0] - 2026-11-12

### Added
- **Place the subtitles anywhere on your screen (Any app).** Drag them in the preview, which stands for
  your screen, or press **Move on screen** to drag a box over the app you watch (any monitor); double-click
  or Enter when done. Named positions (Very low to Top) and a **Reset** put them back.
- Extension: position buttons (Low, Bottom, Higher, Middle) and a **Reset** that also forgets where the
  subtitles were dragged on the current site.

### Fixed
- The Any app **Start / Stop** button showed an old state, so pressing Stop could start the subtitles
  again. It now always says what it will do, and shows Starting… / Stopping… meanwhile.

### Changed
- The Any app page says that it works in every browser without the extension; the README suggests it
  for Firefox, where the extension can't hear protected sites.

## [0.12.0] - 2026-11-12

### Added
- **Subtitle styles for Any app**, the same as in the browser: quick styles (Classic box, Outline, Soft
  shadow, High contrast), text and box colour, box strength, edge (none, soft shadow, outline, drop
  shadow), font, weight, line width, how long lines stay, and the size of the original line.
- **Show the original line** under the translation on screen (Best engine), and a switch for keeping the
  previous line above the new one.
- The preview on the Any app page is drawn exactly as the subtitles on screen, with the previous and
  original lines when they are switched on.

## [0.11.2] - 2026-11-12

### Changed
- The Subtle window uses less CPU while it is open: graphics card readings come from the NVIDIA driver's
  own library instead of starting nvidia-smi twice every few seconds (nvidia-smi is still the fallback).
- The window stops refreshing while it is minimised and catches up as soon as it comes back.
- Settings no longer re-reads the model catalog for every installed speech model on each refresh.

## [0.11.1] - 2026-11-12

### Fixed
- Updates back up only the files they replace (an update could copy unrelated folders inside the Subtle
  folder into its backup). If an update fails, files that only the new version added are removed too.
- The delay chart uses a square-root scale, so short delays stay visible next to a long one.


## [0.11.0] - 2026-11-12

### Changed
- **The Subtle window is redesigned.** Six pages in three groups, each with its own icon:
  - **Home**: status, four tiles (typical delay, speech engine, translator, video memory), a **chart of the
    recent lines' delays** with the median, and the memory overview.
  - **Any app** (new page): subtitles for Discord, games or VLC, with what to listen to, languages and a
    live preview of how the subtitles look.
  - **Models**: the model browser.
  - **Languages** (new page): the speech model for each language, the translator and *Try the translator*
    (replaces the old Translator page).
  - **Settings**: memory and speed, the translator engine, starting, updates, files and logs.
  - **Help**: the three setup steps, shortcuts, where to get help, and about.
- Every card has an icon header and (i) tips where something needs explaining; the sidebar shows live
  status and an *Update available* button.

### Added
- **Check for updates** on demand: *Settings → Updates → Check now* in the window, and on the popup's
  **More** tab.


## [0.10.0] - 2026-11-12

### Changed
- **New model browser** in the Subtle window: every model is a card with ratings for **accuracy** and **speed**
  (from our own benchmark), a **memory bar** measured against your graphics card, its languages, and an
  (i) with the details (license, sizes, where it comes from). Filter by language (Japanese, Chinese,
  Korean, any) or show only installed models; each tab shows how many are installed.
- Small **(i) tips** on the Home page (subtitle delay, subtitles for any app, memory) and for the settings
  that need explaining (live previews, translator memory, Simple mode).


## [0.9.0] - 2026-11-12

### Added
- **Update now**: one click in the Subtle window or the extension popup downloads the new version, checks
  it against the checksum GitHub publishes, keeps models and settings, installs new packages if needed,
  and restarts Subtle. If anything fails, the old version is put back. (Updating from 0.5-0.8 is by hand
  once.)
- The browser extension **reloads itself** after an update (no more `chrome://extensions` step).

### Changed
- The extension popup is now **five tabs** with icons (Home, Language, Display, Style, More) instead of one
  long list. Home shows what the subtitles will be ("Japanese → English, Best engine") at a glance.
- Update notices and "restart the Subtle app" messages appear as a banner at the top of the popup.


## [0.8.0] - 2026-11-12

### Added
- **Linux** (Experimental): `./install.sh` sets everything up inside the Subtle folder, for NVIDIA (CUDA 13
  or 12), AMD (ROCm: speech and translator on the graphics card), Intel (Vulkan translator) or no GPU.
  Start it from the applications menu or `./subtle.sh`.
- **macOS on Apple M-series** (Experimental): the same `./install.sh`; speech runs on the Apple GPU, the
  translator on Metal. Start it with `Subtle.command`.
- Both are installed and checked automatically on clean GitHub machines with every change
  (the *Install test* badge on the README).
- **Firefox** (Experimental): the extension for Firefox is in `extension-firefox/` and as its own download.
  It subtitles the video on the page (not DRM sites like Netflix).
- **Only one program** for *Subtitles for any app*: under *Listen to*, pick e.g. **Only Discord** and
  Subtle hears just that program (Windows 10 version 2004 or newer).
- **Subtle-Setup-<version>.exe**: an optional Windows installer that asks for a folder and sets Subtle
  up there. The zip and `Install Subtle.bat` work as before.


## [0.7.0] - 2026-11-12

### Added
- **Subtitles for any app**: Discord, Zoom, games, VLC, a film on your PC. Start it on the Home page of the
  Subtle window; Subtle listens to what your speakers play and shows subtitles at the bottom of the screen,
  on top of every window, with clicks passing through. Text size, position, box and screen can be set.
- **Learning mode** (popup → Display): the original line with readings over each word: furigana or romaji
  for Japanese, pinyin for Chinese, romanization for Korean. Click a word to see what it means in that
  sentence; the video pauses until you close the card.
- **Subtle Lite**, a second download: only the server for the browser extension, without the extra
  features and their packages (about 260 MB smaller). The full version has a matching **Simple mode**
  switch in Settings that hides the extras.


## [0.6.0] - 2026-11-12

### Added
- **Save subtitles** as `.srt` or `.vtt` from the popup. The lines are timed to the video itself (also
  after seeking or at other playback speeds), and include the original line if *Original-language line* is on.
- **Catch me up** (popup button or **Alt+Shift+U**): a short summary of the last five minutes, shown on
  the video in your subtitle language. Made by the translator on your PC from lines kept in memory.
- **Move the subtitles** by dragging them on the video. The position is remembered for each website;
  double-click puts them back.
- **Shortcuts**: **Alt+Shift+H** hides or shows the subtitles, **Alt+Shift+L** shows the last line again.
- **Update notice**: the Subtle window (and the popup) tell you when a new version is on GitHub. Once a
  day Subtle asks GitHub for the newest version number; nothing else is sent. Settings can turn it off.

### Changed
- The README and the Setup guide now list every supported browser (Chrome, Edge, Brave, Opera,
  Vivaldi and other Chromium browsers) and use `chrome://extensions`, which works in all of them.

## [0.5.0] - 2026-11-12

First public release.

### Added
- **Subtle app for Windows**: a normal window (Home, Models, Translator, Settings, Setup guide)
  plus a tray icon. No console window and no browser inside.
- **One-click install** (`Install Subtle.bat`): a private Python and pinned packages inside the
  Subtle folder, with desktop and Start-menu shortcuts. Nothing is installed system-wide.
- **Built-in translator** (llama.cpp). LM Studio is no longer needed; any OpenAI-compatible
  server still works as an "external" translator.
- **Model manager**: recommended models for your graphics card, one-click downloads (pinned and
  checksum-checked), and `models\` folders where you can drop your own Whisper folders or `.gguf` files.
- **Language-specific speech models**, picked automatically with the Best engine:
  Parakeet 0.6B for Japanese and SenseVoice Small for Chinese. **Settings → Speech model for each
  language** changes the defaults.
- **Subtitle delay counter** on the Home page: last line, average and median, in milliseconds.
- **Subtitle style options** in the extension popup: presets, text and box colours, box opacity,
  text edge, font, weight, line width and how long lines stay on screen, with a live preview.
- New extension and app icons, and a redesigned popup.

### Changed
- Whisper, Parakeet and SenseVoice run on Subtle's own loader (no transformers, NeMo or FunASR),
  with CUDA graphs on the GPU.
- Start-up takes about 3 seconds instead of 17.
- The translator is set up for subtitles: small context, 8-bit cache, deterministic output, and it
  reuses translations of lines that repeat.

### Performance
- **0 video memory while idle**: models load when a tab starts subtitles and are unloaded 5 minutes
  after the last one (adjustable, or press **Free memory now**).
- Only one speech model in memory at a time; the translator only runs for the Best engine.
- Best engine (Whisper turbo + Qwen3 4B) uses about 5.7 GB of video memory; Fast about 4.1 GB.

[Unreleased]: https://github.com/ddsaamir/subtle/compare/v0.15.0...HEAD
[0.15.0]: https://github.com/ddsaamir/subtle/compare/v0.14.2...v0.15.0
[0.14.2]: https://github.com/ddsaamir/subtle/compare/v0.14.1...v0.14.2
[0.14.1]: https://github.com/ddsaamir/subtle/compare/v0.14.0...v0.14.1
[0.14.0]: https://github.com/ddsaamir/subtle/compare/v0.13.1...v0.14.0
[0.13.1]: https://github.com/ddsaamir/subtle/compare/v0.13.0...v0.13.1
[0.13.0]: https://github.com/ddsaamir/subtle/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/ddsaamir/subtle/compare/v0.11.2...v0.12.0
[0.11.2]: https://github.com/ddsaamir/subtle/compare/v0.11.1...v0.11.2
[0.11.1]: https://github.com/ddsaamir/subtle/compare/v0.11.0...v0.11.1
[0.11.0]: https://github.com/ddsaamir/subtle/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/ddsaamir/subtle/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/ddsaamir/subtle/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/ddsaamir/subtle/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/ddsaamir/subtle/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/ddsaamir/subtle/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/ddsaamir/subtle/releases/tag/v0.5.0

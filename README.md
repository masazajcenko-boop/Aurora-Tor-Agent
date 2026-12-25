# Aurora Tor Agent

Firefox/Tor Browser port of the user's Chrome Crawler Agent Edition source.

## Source parity

The codebase is copied from `masazajcenko-boop/Agent`, branch `feature/chrome-crawler-floating-window`, including its full panel UI, page DOM tools, item extraction, SKRIPT modules, art/animation, attachments, model selection, retry logic, A-RAG bridge, and documentation.

This is a source port, **not yet a verified feature-equivalent release**. Firefox does not implement Chrome's `debugger` API, so CDP-based trusted mouse/keyboard input and the SKRIPT Runtime binding runner need a Firefox-specific implementation. Chrome's `sidePanel` and `declarativeNetRequest` are also not used. The Tor Browser compatibility and all features must be tested separately.

## Install for testing

1. Download and extract the branch ZIP.
2. In Tor Browser open `about:debugging#/runtime/this-firefox`.
3. Choose **This Firefox** → **Load Temporary Add-on…**.
4. Select this folder's `manifest.json`.
5. Open a normal HTTP/HTTPS page and click the Aurora toolbar icon.

Temporary add-ons must be loaded again after restarting the browser.

## Compatibility notes

- Manifest V3 uses Firefox's `background.scripts` event-page implementation.
- Browser APIs use Firefox's Promise-based `browser.*` namespace.
- No Chrome debugger permission or API is requested.
- No automatic updater is enabled in this port.
- Page content is untrusted input. Model actions must keep the source agent's confirmations and policy checks.

## Tor privacy warning

Tor Project discourages third-party extensions because they can change the browser fingerprint and increase attack surface. This build does not promise anonymity. Do not use it for sensitive Tor sessions. It does not change Tor proxy, circuits, security level, or NoScript settings.

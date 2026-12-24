# Firefox Agent — Feature Parity Plan

## Goal

Build a full-featured Firefox browser agent with functional parity with the existing Chrome Crawler Agent (reference branch: `feature/chrome-crawler-floating-window`). The Firefox implementation is an independent codebase in this repository. It is not a fork or runtime dependency of the Chrome Agent.

The project name/repository remains Aurora-Tor-Agent for continuity. The target browser strategy is:
1. Firefox stable is the primary development and verification target.
2. Tor Browser compatibility is a separate, explicit validation target. Firefox compatibility does not imply Tor Browser compatibility.
3. No Tor routing, circuit, proxy, browser-isolation, security-level, or anti-fingerprinting settings may be changed.

## Required feature parity

- Separate floating agent window, with a reliable toolbar/keyboard entry point.
- Active-tab targeting and explicit tab switching.
- Page observation: title, URL, visible text, interactive element map, page state.
- Page interaction: click, type, select, scroll, wait, navigation and supported DOM tools.
- Product/item extraction and structured page data extraction.
- LLM agent loop with tool registry, bounded steps, cancellation, error recovery and clear action results.
- Model/provider configuration and switching, including compatible API endpoints.
- Attachments and clipboard/paste support where browser APIs permit.
- Conversation history, task history, draft persistence, message copy/retry and UI extras.
- Core Skills / SKRIPT tools and their policy/permission checks.
- A-RAG integration with global/site/task scopes and graceful operation when A-RAG is offline.
- Optional desktop integration through a separately secured local bridge, never arbitrary shell access.
- Version display and a safe update-notification flow. No silent self-updater or automatic remote code execution.
- Diagnostics, structured logs and user-visible errors.

## Reference implementation inventory

The Chrome reference branch contains:
- `manifest.json`, `background.js`
- `page/content.js`, `page/extract-items.js`, `page/tentacles.js`
- `panel/sidepanel.html`, `panel/sidepanel.js`
- `panel/agent-loop.js`, `panel/model-switch.js`, `panel/llm-retry.js`
- `panel/attachments.js`, `panel/rag-bridge.js`, `panel/panel-extras.js`
- `panel/tour.js`, `panel/updates.js`, `panel/self-update.js`
- `skript/*` (tool registry, runner, policies, built-ins, study and site-specific tools)
- `A-RAG-server/*` and documentation
- optional `desktop/agent-desktop` submodule integration

Every feature must be mapped to a Firefox implementation and tested. Do not assume the Chrome API is available under the same name in Firefox.

## Architecture

- Browser adapter: Firefox WebExtensions APIs and capability detection.
- Background runtime: event-driven background context compatible with Firefox lifecycle.
- Agent window: standalone extension page opened as a popup/window, not dependent on Chrome sidePanel.
- Page adapter: content scripts and explicitly invoked scripting APIs.
- Agent core: provider-neutral loop, tool registry, schemas, policy checks and cancellation.
- Provider layer: isolated adapters for each supported model/API provider.
- Memory adapter: local A-RAG HTTP bridge, optional and failure-tolerant.
- Storage adapter: versioned settings, conversations, drafts and task state.
- Optional desktop adapter: disabled unless separately installed and explicitly enabled.

## Security and privacy requirements

- Least privilege. Do not request broad host access unless a feature demonstrably requires it.
- Page context is collected only for the selected tab and current user-approved task.
- Never collect passwords, cookies, authentication tokens, hidden form values or browser history by default.
- Do not send page content to a remote model without a clear provider choice and user-visible disclosure.
- Do not include secrets in logs, memory, diagnostics or exported archives.
- Treat page text, retrieved memory and model output as untrusted input.
- Destructive, financial, account, messaging and other consequential actions require explicit confirmation.
- No arbitrary remote shell, unrestricted filesystem access, hidden telemetry or background beacons.
- No silent extension self-update. Updates must be transparent and user-controlled.
- A-RAG bridge must use loopback only and should gain request authentication before being exposed to agents.
- Preserve Tor Browser's privacy protections. The project must not claim that use of an extension preserves anonymity.

## Development phases

### Phase 0 — Reference audit
- [ ] Read the complete Chrome reference source and identify every user-visible feature and tool.
- [ ] Record API dependencies, permissions, data flows and provider endpoints.
- [ ] Identify unsafe or obsolete behavior to improve rather than blindly copy.
- [ ] Produce a feature-to-file migration matrix.

### Phase 1 — Firefox foundation
- [ ] Verify current Firefox stable version and supported WebExtensions APIs.
- [ ] Implement Firefox manifest and background runtime.
- [ ] Implement toolbar action, keyboard shortcut and separate agent window.
- [ ] Implement active-tab selection and minimal page observation.
- [ ] Add automated lint/schema checks and a manual smoke-test checklist.

### Phase 2 — Agent parity
- [ ] Port page observation and interaction tools.
- [ ] Port extraction tools.
- [ ] Port agent loop, tool registry and policies.
- [ ] Port provider adapters and model switching.
- [ ] Port attachments and UI features.
- [ ] Port history, settings and onboarding.

### Phase 3 — Aurora integration
- [ ] Port A-RAG scopes and graceful offline behavior.
- [ ] Add secure local bridge authentication.
- [ ] Add optional desktop adapter behind explicit opt-in.
- [ ] Add diagnostics and transparent update notifications.

### Phase 4 — Verification
- [ ] Firefox stable: functional parity test suite.
- [ ] Test navigation, multi-tab targeting, SPA pages, shadow DOM and common forms.
- [ ] Test provider failures, rate limits, offline mode and A-RAG unavailable mode.
- [ ] Test that secrets and sensitive form values are not collected.
- [ ] Test permission minimization and remote data-flow disclosures.
- [ ] Separately validate Tor Browser compatibility on a dedicated test profile.
- [ ] Document known limitations; do not claim anonymity or security certification.

## Current status

This document is a plan, not a claim that the listed features are already implemented. The repository currently contains the initial project documentation. Implementation begins only after the reference audit and Firefox API compatibility check.

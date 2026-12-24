# Architecture

## Scope

Aurora Tor Agent is a standalone browser extension and agent runtime for Tor Browser. It has its own repository, release process, permission model, UI, and implementation. It is not a Chrome Agent fork or a shared-code package.

Feature parity is a product goal, not a reason to inherit Chrome-specific implementation details. Browser integration must be designed around APIs verified in the target Tor Browser release.

## Proposed layers

1. **Browser adapter**: the smallest possible WebExtension surface for tabs, active-page metadata, commands, and user-initiated page interaction.
2. **Agent UI**: popup and, if supported safely and reliably, a separate floating window. UI must clearly show the active tab and current task.
3. **Agent core**: task state machine, planning loop, cancellation, bounded tool execution, and audit events.
4. **Tool registry**: explicit, typed capabilities. No arbitrary shell, hidden network interception, or unrestricted browser control.
5. **Provider adapters**: optional local or cloud model providers behind a common interface. Provider selection and outbound data are visible to the user.
6. **Memory adapter**: optional bridge to Aurora memory services. Disabled by default until explicitly configured and authenticated.

## Data flow

- The extension does not read page contents merely because a tab is open.
- Page context is collected only after a clear user action or an explicit per-task approval.
- Before sending context to a remote provider, show what categories of data will leave the device and which provider receives them.
- Cookies, passwords, authentication tokens, form secrets, and browser history are excluded from the default context pipeline.
- Local memory writes are scoped, inspectable, and deletable by the user.

## Tor-specific constraints

- Do not modify Tor routing, proxy settings, circuit behavior, security level, or browser isolation.
- Do not attempt to defeat anti-fingerprinting protections.
- Do not add persistent identifiers or telemetry.
- Do not silently fetch third-party resources from page context.
- Do not infer that Firefox compatibility guarantees Tor Browser compatibility.
- Test only against supported Tor Browser builds and document the exact version.

## Initial implementation sequence

1. Confirm supported Tor Browser version and WebExtension manifest/API compatibility.
2. Add the smallest possible extension shell.
3. Implement a user-invoked UI and message passing.
4. Add a read-only page-context capability with visible approval.
5. Add provider adapters with explicit outbound-data consent.
6. Add optional authenticated local-memory integration.
7. Add automated checks and manual privacy regression tests.

## Non-goals

- Replacing Tor Browser or changing its privacy model.
- Circumventing website access controls.
- Hidden collection, surveillance, or deanonymization.
- Running arbitrary commands on the host.

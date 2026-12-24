# Security and Privacy Baseline

## Threat model

The extension may encounter hostile pages, malicious prompts embedded in page content, compromised model providers, and accidental disclosure by the user. Page content is untrusted input, never executable policy.

## Required controls

- Request only permissions required for a visible feature.
- No broad host permissions by default.
- No `debugger`, `webRequest`, clipboard, downloads, native messaging, or filesystem permissions in the initial shell.
- No collection of cookies, passwords, authentication headers, or hidden form values.
- No telemetry or analytics in the initial release.
- No automatic update mechanism that downloads and executes arbitrary code.
- No remote shell or unrestricted command execution.
- Validate messages between UI, background, and content scripts.
- Treat page text and model output as untrusted data.
- Bound task duration, tool calls, response size, and retries.
- Provide a visible stop/cancel control and a local audit trail that avoids storing secrets.
- Keep provider keys in extension-managed secure storage where available; never commit keys or print them to logs.
- Require explicit approval before transmitting page content to a remote provider.
- Require explicit approval for consequential actions.

## Tor Browser protections

The extension must never change Tor proxy settings, circuits, browser isolation, security level, anti-fingerprinting settings, or other privacy protections. Do not add unique identifiers, cross-site tracking, or background beacon requests.

Extensions can increase fingerprinting surface. Keep the UI and API footprint small, document each permission, and test behavior with Tor Browser's actual security settings.

## Review checklist

- [ ] Every permission maps to a documented user-facing feature.
- [ ] No unnecessary host permissions.
- [ ] No secrets in source, storage exports, logs, or test fixtures.
- [ ] No automatic page scraping.
- [ ] Remote data flow is visible and consent-based.
- [ ] Page content cannot override system policy or tool authorization.
- [ ] No change to Tor settings or network routing.
- [ ] Stop/cancel reliably interrupts agent tasks.
- [ ] Dependency versions are pinned and reviewed.
- [ ] Build artifacts are reproducible and inspectable.

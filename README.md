# Aurora Tor Agent

An independent browser agent designed specifically for Tor Browser.

Aurora Tor Agent is a standalone project. It is not a Chrome Agent port, fork, or shared-code extension. It may pursue feature parity with the separate Aurora Chrome Agent while keeping its own architecture, lifecycle, permissions, releases, and security decisions.

## Project status

**Stage:** Initial project scaffold  
**Current focus:** Verify Tor Browser compatibility and define a minimal, safe Firefox-compatible WebExtension.

## Important Tor Browser warning

The Tor Project strongly discourages installing additional browser extensions because they can increase fingerprinting, weaken security, or affect privacy. This project is experimental and is not endorsed or supported by the Tor Project. Do not use it for activities where anonymity or personal safety depends on an unchanged Tor Browser configuration. See the [Tor Project guidance on add-ons](https://support.torproject.org/tor-browser/features/plugins/) and [safe Tor Browser use](https://support.torproject.org/tor-browser/security/using-tb-safely/).

## Design goals

- A dedicated agent interface, with a separate floating-window workflow where supported by the browser.
- A modular agent runtime and tool system.
- Explicit model/provider configuration.
- Optional integration with Aurora memory services, disabled until configured.
- User-controlled page context sharing. Never silently transmit page contents, screenshots, cookies, credentials, or browsing history.
- Narrow permissions and transparent capability indicators.
- No hidden telemetry, background surveillance, traffic interception, or attempts to weaken Tor Browser protections.
- No arbitrary remote shell or unattended execution of risky actions.
- Reproducible builds and user-controlled updates.

## Privacy and Tor compatibility

Browser extensions can affect privacy and fingerprinting. This project will minimize permissions and avoid unnecessary APIs. It will not attempt to alter Tor routing, disable security features, bypass browser isolation, or identify users. Any external model request must be clearly disclosed and initiated or approved by the user.

The extension must be tested against the actual Tor Browser version and its supported WebExtension APIs. Compatibility must not be assumed from Firefox alone.

## Initial milestones

1. Repository and security baseline.
2. Verify target Tor Browser version and extension API compatibility.
3. Minimal WebExtension manifest and browser action.
4. Independent agent UI and message bridge.
5. Explicit, user-approved page-context capture.
6. Provider adapter interface.
7. Optional local Aurora memory bridge with authentication.
8. Permission, privacy, and compatibility testing.

## Repository structure

```
manifest.json
background/
  service-worker.js
content/
  content-script.js
ui/
  popup/
  floating/
core/
  agent/
  providers/
  permissions/
docs/
  ARCHITECTURE.md
  SECURITY.md
  DEVELOPMENT.md
tests/
```

This structure is a target layout, not a claim that all components are implemented.

## Development principles

- Keep this repository independent from the Chrome Agent repository.
- Do not copy Chrome-specific APIs or assume Manifest V3 behavior without checking Tor Browser compatibility.
- Keep secrets out of source control.
- Make permissions and data flows understandable to the user.
- Prefer local processing; make cloud processing opt-in and visible.
- Document implemented behavior separately from planned behavior.

## License

License decision pending.

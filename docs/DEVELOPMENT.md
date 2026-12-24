# Development

## Current status

This repository is at the documentation and compatibility-validation stage. No extension runtime is considered implemented until the relevant source files and tests exist.

## Before choosing a manifest version

Verify the exact target Tor Browser release and its supported WebExtension APIs. Check official Tor Project documentation and Mozilla compatibility documentation. Do not select Manifest V2 or V3 based only on generic Firefox guidance.

Record:
- Tor Browser version and platform.
- Manifest version accepted by that build.
- Supported background execution model.
- Supported browser APIs required by the design.
- Any restrictions or compatibility differences.
- Test date and reproducible test steps.

## Local development

1. Clone this repository.
2. Check out `feature/tor-agent-core`.
3. Review the permission and data-flow documentation before adding APIs.
4. Load an unpacked extension only in a test profile or test environment.
5. Test with a clean Tor Browser profile and its default protections.
6. Inspect browser console output and network activity.
7. Confirm that no data is sent externally without a clear user action.

## Contribution rules

- Keep changes scoped and easy to review.
- Never commit API keys, tokens, personal browsing data, or real user profiles.
- Add tests for message validation and permission boundaries.
- Document each new permission and its user-facing purpose.
- Do not weaken Tor Browser settings to make a feature work.
- Separate verified behavior from assumptions and planned work.

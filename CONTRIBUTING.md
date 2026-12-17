# Contributing to @noobdigital/react-native-smart-onboarding

Thank you for helping improve Smart Onboarding. Focused bug fixes, tests, documentation improvements, accessibility work, and reproducible platform issues are welcome.

## Before you start

- Search existing issues and pull requests before opening a new one.
- Use GitHub Issues for bugs and feature requests; use Discussions for usage questions if enabled.
- Report vulnerabilities privately following [SECURITY.md](SECURITY.md), if available. Do not post exploits, tokens, or customer data in public issues.
- Follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), if available.
- Discuss major public API changes with maintainers before implementation.

## Report a bug

Include:

- Package version and installation method (registry, workspace, or local tarball)
- React Native, React, Node.js, TypeScript, and package manager versions
- iOS/Android OS, device or simulator, Xcode/Swift/CocoaPods or Gradle/AGP/Kotlin versions as applicable
- Architecture: Paper/Old or Fabric/New
- Reproduction repository or minimal steps and relevant tutorial configuration
- Selector type (`text`, `accessibilityLabel`, `nativeId`, `relative`, `anchor`) and whether a fallback is configured
- Expected/actual spotlight position and screenshots or a recording
- Sanitized JS and native logs; omit secrets and personal data

For navigation issues, include the navigator implementation, screen names, and the point at which the target becomes visible.

## Development

1. Fork and clone the repository.
2. Branch from `main`, e.g. `fix/ios-native-id`.
3. Install dependencies using the repository lockfile (`yarn install` if Yarn is used).
4. Make the smallest focused change; avoid unrelated formatting and dependency upgrades.
5. Update relevant tests and documentation.
6. Run scripts available in the repository's `package.json` (build, typecheck, lint, tests where present).
7. Rebuild the native SampleApp when changing Swift or Kotlin. A Metro refresh alone does not rebuild native code.

## Engineering guidelines

- Preserve the typed public API and existing tutorial configuration semantics unless a breaking change is explicitly approved.
- Keep the host application's analytics implementation separate from the SDK's `onCTAPress` callback.
- Do not introduce mandatory wrappers, refs, or identifiers into consumer screen components.
- Preserve working selector paths when changing another selector. Test `text`, `accessibilityLabel`, `nativeId`, anchor and relative targeting independently.
- Check native target coordinates, safe-area behavior, and fallback handling on both platforms.
- Handle navigation transitions, repeated CTA taps, screen unmount, and rejected native promises without duplicate callbacks or stale overlays.
- Avoid fixed delays as a substitute for lifecycle correctness. If retries are necessary, bound and cancel them.
- Keep accessibility semantics meaningful; `accessibilityLabel` is not an arbitrary tracking identifier.
- Do not commit secrets, provisioning profiles, generated archives, or local build output.

## Testing checklist

- [ ] iOS and Android (record OS/device versions)
- [ ] Old and New Architecture, where supported by the chosen React Native versions
- [ ] First launch, next/back/skip/finish, completion and analytics payload
- [ ] Home-to-Profile and back, rapid navigation, restart and unmount
- [ ] Native selector found, missing selector, ordered selector fallback, and invalid target
- [ ] Circle, rectangle, rounded rectangle; immersive and card presentations
- [ ] Dark/light appearance, small screens, accessibility text scaling where applicable
- [ ] No regression in existing text matching

If automated coverage is impractical, provide exact manual steps, environment, observed results, and screenshots.

## Pull requests

Use concise commits (e.g. `fix:`, `feat:`, `docs:`, `test:`, `refactor:`). PRs should explain the problem, scope, API impact, test matrix, and any remaining limitations. Update `CHANGELOG.md` for user-visible changes. Do not bump versions unless a maintainer requests it.

## License

Contributions are submitted under the repository's existing license; see [LICENSE](LICENSE).

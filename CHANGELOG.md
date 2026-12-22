# Changelog

All notable changes to this project will be documented in this file.

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [0.5.1] - 2026-12-22

### Fixed

- Fixed Android selector visibility detection in split-screen, freeform,
  and foldable window configurations by using consistent view-local and
  root-relative coordinates with a 1 px tolerance.

- Fixed Android native error propagation to preserve `TARGET_NOT_FOUND`,
  `TARGET_NOT_VISIBLE`, and `CANCELLED` error codes instead of reporting
  them as `SHOW_FAILED`. This ensures compatibility with the existing
  `waitMs` selector retry mechanism.

- Fixed Android default title and description colors in the `card`
  presentation. Defaults now match iOS: white text for `immersive`
  and dark text for `card`. Explicit `titleColor` and
  `descriptionColor` values remain unchanged.

- Fixed `style.glowEnabled` handling on iOS and Android.
  Glow remains enabled by default when `glowColor` is provided.
  Set `glowEnabled: false` to disable it.

### Notes

- No public API, dependency, or tutorial configuration changes are required.
- Existing RTL support, automatic scrolling, selector targeting,
  CTA callbacks, and persistence APIs remain unchanged.
- Step `image` rendering remains iOS-only.
- Persisted tutorial display counts are not scoped per user.
- Rebuild the native application after upgrading.

## [0.5.0] - 2026-12-21

### Added

- Optional `isRTL` boolean on `SmartOnboardingProvider` for explicit right-to-left tutorial presentation; defaults to `false` to preserve existing LTR behavior.
- Optional `TutorialStep.isRTL` override for steps that need a different direction from the provider. Imperative `showStep(step)` also accepts the flag.
- Native RTL-aware title/description alignment and CTA row direction on iOS and Android, allowing apps to supply Arabic or other localized tutorial content and button labels through existing configuration.

### Fixed

- Android card positioning in RTL-locale applications by keeping overlay geometry LTR and using physical left/top gravity for the positioned card.
- Android mixed-direction paragraph handling with first-strong text direction and the configured RTL flag as fallback.
- iOS LTR text alignment retains UIKit's natural alignment instead of forcing left alignment.

### Notes

- RTL is opt-in. Apps can pass `isRTL={I18nManager.isRTL}` or their own language-direction state. The SDK does not translate content or automatically detect language.
- Spotlight coordinates, anchor `left`/`right`, and `actionPosition.horizontal` remain physical and are **not** mirrored.
- Existing selector resolution, automatic scrolling, `waitMs` retries, CTA callbacks, and persistence APIs are unchanged.
- On Android, the host application should enable `android:supportsRtl="true"` when supporting RTL layouts.
- Rebuild the native application after upgrading and validate Arabic RTL and English LTR on both platforms before production rollout.

## [0.4.0] - 2026-12-20

### Added

- Optional `waitMs` on selector targets to wait for asynchronously mounted UI elements, such as API-dependent product details or CTAs.
- Retry missing selector targets (`TARGET_NOT_FOUND`) at approximately 250 ms intervals until the configured timeout. Waiting is **opt-in**: omitting `waitMs` or setting it to `0` preserves the previous immediate-failure behavior.
- Cancellation of pending retry delays when the tutorial is dismissed or its provider effect is cleaned up.

### Changed

- When a subsequent step's selector is missing and waiting is enabled, the previous spotlight is hidden after the first failed lookup rather than remaining on an outdated target.
- Android hardware Back is passed through to the host app while no spotlight is visible during target waiting.
- No native API, dependency, or existing tutorial configuration changes are required.

### Notes

- A coordinate `fallback` may resolve immediately instead of waiting for a missing selector. Omit it when the step must wait for API-rendered content.
- Only `TARGET_NOT_FOUND` is retried. `TARGET_NOT_VISIBLE` and other native errors are reported without retrying.
- On timeout, the tutorial ends and `onError` is called. Waiting does not load API data or find unmounted virtualized list items.
- The timeout bounds retry attempts; a native `show()` call can take additional time.

## [0.3.1] - 2026-12-19

### Fixed

- Android hardware Back now dismisses an active tutorial without navigating the underlying screen.
- Prevented stale spotlights from remaining visible when a tutorial step fails to resolve.
- Improved handling of cancelled native requests during screen transitions.
- Added guards to prevent outdated tutorial effects from dismissing newer overlays.
- Ensured tutorial completion callbacks execute even when native dismissal reports an error.

### Changed

- Improved tutorial lifecycle cleanup and error handling.
- No changes to the public API, native targeting, or scrolling configuration.

## [0.3.0] - 2026-12-19

### Added

- Automatic scrolling to mounted off-screen selector targets before displaying the native spotlight on iOS and Android.
- Scroll-container support for React Native `ScrollView` and mounted `FlatList` content, without requiring onboarding wrappers or scroll refs.
- Target visibility checks and coordinate recalculation after scrolling.
- Cancellation guards for pending native spotlight requests when a tutorial is hidden or superseded.
- Example-app walkthrough demonstrating automatic scrolling to an off-screen CTA, with additional Android and iOS preview screenshots.

### Changed

- Improved spotlight positioning around off-screen targets by requesting additional scroll space where the container permits it.
- Updated documentation for automatic scrolling, scroll limits, and mounted versus virtualized list items.

### Limitations

- Virtualized `FlatList` items that have not mounted are not discoverable through native selector traversal; index-based scrolling is not included.
- Scroll positioning remains constrained by available content size, insets, and platform-specific scroll behavior.

## [0.2.0] - 2026-12-18

### Added

- Optional persistent tutorial display-count tracking using an application-provided storage adapter, such as AsyncStorage.
- `maxDisplayCount` to limit how many times a tutorial can be displayed.
- `clearTutorialStorage()` to clear onboarding-owned stored counts and reset in-memory state.
- `resetTutorial(tutorialId)` to reset and replay a specific tutorial.
- SampleApp controls demonstrating tutorial restart and storage clearing.

### Changed

- Tutorial display counts can persist across application relaunches when a storage adapter is configured.
- Documentation distinguishes clearing stored counts from resetting a specific tutorial.

## [0.1.0]

### Added

- Native spotlight onboarding on iOS and Android, with screen-based tutorial configuration.
- Targeting strategies: visible text, accessibility label, native ID, relative rectangles, and screen-edge anchors, with ordered selector fallback.
- Rounded rectangle, rectangle, and circular cutouts; configurable colors, glow, typography, presentation, and CTA themes.
- Root-level `SmartOnboardingProvider` and `showStep` / `hideTutorial` functions.
- `onCTAPress` events for skip, back, next, and finish, and `onComplete` for completed/skipped tours.
- SampleApp demonstrations for Home/Profile navigation, targeting, and tutorial restart.

[0.5.1]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.5.1
[0.5.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.5.0
[0.4.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.4.0
[0.3.1]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.3.1
[0.3.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.3.0
[0.2.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.2.0
[0.1.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.1.0
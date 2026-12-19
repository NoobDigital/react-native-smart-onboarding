# Changelog

All notable changes to this project will be documented in this file.

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [0.3.1] - 2026-12-19

### Fixed

- Android hardware Back now dismisses an active tutorial without navigating the underlying screen.
- Prevented stale spotlights from remaining visible when a tutorial step fails to resolve.
- Improved handling of cancelled native requests during screen transitions.
- Prevented outdated tutorial effects from dismissing newer overlays.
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
- Scroll positioning remains constrained by the available content size, insets, and platform-specific scroll behavior.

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

[0.3.1]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.3.1
[0.3.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.3.0
[0.2.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.2.0
[0.1.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.1.0

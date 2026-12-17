# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

### Added

- Native spotlight onboarding on iOS and Android, with screen-based tutorial configuration.
- Targeting strategies: visible text, existing accessibility label, existing native ID, relative rectangles and screen-edge anchors, with ordered selector fallback.
- Rounded rectangle, rectangle and circular cutouts; configurable colors, glow, typography, presentation, and CTA themes.
- Root-level `SmartOnboardingProvider` and `showStep` / `hideTutorial` functions.
- `onCTAPress` event data for skip, back, next and finish, and `onComplete` for completed/skipped tours.
- SampleApp demonstrations for Home/Profile navigation, targeting and tutorial restart.


[0.1.0]: https://github.com/NoobDigital/react-native-smart-onboarding/releases/tag/v0.1.0
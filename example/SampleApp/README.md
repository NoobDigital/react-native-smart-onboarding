# Smart Onboarding SampleApp

This React Native example demonstrates how to integrate `@noobdigital/react-native-smart-onboarding` at the application root, target existing native views, and test tutorial behavior on iOS and Android.

> This is the **example app**, not the SDK installation guide. For the public API and configuration options, see the [root README](../../README.md).

## Prerequisites

- A working React Native development environment for the version declared in `example/SampleApp/package.json`.
- Node.js and the package manager used by the example's lockfile.
- **iOS:** macOS, Xcode, CocoaPods, and an iOS simulator or configured device.
- **Android:** Android Studio, the required Android SDK/JDK, and an emulator or configured device.

Use the React Native version and native toolchain requirements from the actual example project; do not assume they match other React Native projects.

## Install and run

Run these commands from the repository root:

```bash
cd example/SampleApp
```

Install JavaScript dependencies using the package manager represented by the example's lockfile:

```bash
yarn install
```

If the example uses `package-lock.json` rather than a Yarn lockfile, use `npm install` instead. Keep one package manager consistent with the repository.

For **iOS** (macOS only), install pods after JavaScript dependencies:

```bash
cd ios
pod install
cd ..
```

Start Metro in one terminal:

```bash
yarn start
```

In another terminal, run the app:

```bash
# iOS
yarn ios

# or Android
yarn android
```

If using npm, the equivalent commands are `npm run start`, `npm run ios`, and `npm run android`, provided those scripts exist in `package.json`.

**Local SDK development:** Check how `example/SampleApp/package.json` resolves `@noobdigital/react-native-smart-onboarding` (published version, local path, or workspace). Ensure you are testing the intended SDK build. After changing native Swift/Kotlin code or native dependencies, reinstall pods as applicable and rebuild the app; Metro reload alone is insufficient.

## What the demo covers

### Home screen

- Text selectors for **Welcome to Noob Digital** and **Smart Onboarding**.
- A circular `nativeId` spotlight on the feature icon (`nativeID="home-feature-icon"`).
- A **Restart Home Tutorial** button that uses the example's `restartTutorial` callback.
- A **Clear Tutorial Storage** button that calls the SDK's `clearTutorialStorage()` utility.

### Profile screen

- An `accessibilityLabel` selector for the Account Settings card.
- A restart control for the Profile tutorial.

### Root integration

- `SmartOnboardingProvider` is configured centrally and receives the current `screenName` from React Navigation.
- CTA and completion callbacks are handled at the root.
- Individual screens do not require onboarding-specific wrapper components.

## persistence and display limits

The SDK adds AsyncStorage-backed tutorial state, `clearTutorialStorage()`, tutorial reset support, and `maxDisplayCount` to limit tutorial displays.

### Suggested validation

1. Launch the app and complete a tutorial.
2. Fully terminate and relaunch the app. Confirm that the SDK applies its persisted completion policy.
3. Use **Clear Tutorial Storage** on Home. Relaunch or trigger the appropriate restart flow to verify the saved records were cleared.
4. Use **Restart Home Tutorial** to test immediate replay through the example's existing restart callback.
5. To validate `maxDisplayCount`, configure a tutorial with the supported property in the SDK's current type definition, exercise repeated eligible displays, and confirm the limit is enforced across relaunches as intended.



## Targeting and native resolver notes

The example uses `nativeID`, `collapsable={false}`, and accessibility labels as **test fixtures**. They are not mandatory SDK-wide integration requirements. Selectors can only resolve identifiers and labels actually exposed by the host app's mounted native view hierarchy.

The `nativeID` and accessibility-label test steps intentionally omit coordinate fallbacks. This makes selector failures visible rather than allowing a coordinate fallback to mask them.

If the third Home step cannot resolve, the provider can report `TARGET_NOT_FOUND` and cannot advance until the target is resolvable. Verify the element is mounted, visible, and laid out. For React Navigation native-stack transitions, the route name may change before the destination view is measurable.

## Troubleshooting

- **`TARGET_NOT_FOUND`:** Check the exact selector, current route, mounted native view, and layout readiness. On iOS, `nativeID` and `testID` are not interchangeable.
- **Tutorial does not appear again:** Check persisted completion and `maxDisplayCount` before assuming the native resolver failed.
- **Clearing storage has no immediate visual effect:** Restart the tutorial using the example's replay control or relaunch, depending on the behavior being tested.
- **Native module unavailable:** Confirm dependency installation, autolinking, CocoaPods/Gradle setup, and perform a full native rebuild.
- **TypeScript declarations seem outdated:** Rebuild/reinstall the intended SDK version and verify the declarations in the installed package.

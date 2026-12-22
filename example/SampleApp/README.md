# Smart Onboarding SampleApp

This React Native example demonstrates how to integrate `@noobdigital/react-native-smart-onboarding` at the application root and validate native spotlights on iOS and Android.

For SDK installation and the complete API, see the [repository README](../../README.md).

## Prerequisites

- A React Native development environment compatible with this example's `package.json`.
- Node.js and the package manager matching the example's lockfile.
- **iOS:** macOS, Xcode, CocoaPods, and a simulator or device.
- **Android:** Android Studio, Android SDK/JDK, and an emulator or device.

## Install and run

From the repository root:

```bash
cd example/SampleApp
yarn install
```

Use `npm install` instead if the example uses `package-lock.json`. Do not mix package managers.

On iOS:

```bash
cd ios && pod install && cd ..
```

Start Metro:

```bash
yarn start
```

In another terminal:

```bash
yarn ios
# or
yarn android
```

For npm, use the equivalent `npm run` scripts if they exist in `package.json`.

### Use the latest stable SDK release

For a consuming application, install the latest published SDK to receive the newest fixes and improvements:

```bash
npm install @noobdigital/react-native-smart-onboarding@latest
# or
yarn add @noobdigital/react-native-smart-onboarding@latest
```

**For local SDK development:** Check how `example/SampleApp/package.json` resolves the SDK. If it uses a local path or workspace, keep that link to test unpublished changes. Installing `@latest` would instead test the published package. Confirm the actual resolved package before evaluating changes.

After native Swift/Kotlin changes or SDK upgrades, reinstall pods if needed and perform a **full native rebuild**. Metro reload alone is insufficient. Validate upgrades against your React Native version and supported devices before production rollout.

## What the demo covers

- **Home:** Text selectors for `Welcome to Noob Digital` and `Smart Onboarding`.
- **Home:** Circular spotlight on `nativeID="home-feature-icon"`.
- **Home:** Automatic scrolling to the mounted off-screen `home-offscreen-cta`.
- **Profile:** `accessibilityLabel` selector for `Account settings card`.
- **Navigation:** Root-level `SmartOnboardingProvider` receives `screenName` from React Navigation.
- **Lifecycle:** CTA and completion callbacks, tutorial restart, optional AsyncStorage persistence, and display limits.
- **RTL:** Arabic tutorial text, localized CTA labels, and RTL native presentation.

The sample targets existing views without onboarding-specific wrappers. Stable native IDs and accessibility labels are test fixtures, not mandatory requirements for every SDK target.

## Test Arabic and RTL

The SDK does not translate strings or change the host application's language. Provide Arabic tutorial content and explicitly enable RTL.

In `App.tsx`, pass the flag to your existing provider:

```tsx
const isRTL = true; // Test only; use the app's direction state in production.

<SmartOnboardingProvider
  screenName={screenName}
  tutorials={activeTutorials}
  isRTL={isRTL}
  storage={AsyncStorage}
  defaultCTAStyles={arabicCTAStyles}
>
  {/* Existing NavigationContainer and RootNavigator */}
</SmartOnboardingProvider>
```

For example, define translated CTA labels:

```tsx
const arabicCTAStyles: CTATheme = {
  skip: { label: 'تخطي' },
  back: { label: 'السابق' },
  next: { label: 'التالي' },
  finish: { label: 'تم' },
};
```

Translate the `title` and `description` of the tutorial steps. **Keep selector values matching the actual screen UI.** Do not translate a text selector for `Welcome to Noob Digital` unless the screen itself renders the translated text. Step-level CTA labels override provider defaults, so translate those as well.

Run these checks on **both iOS and Android**:

1. **Forced RTL:** English device locale with `isRTL={true}`.
2. **Arabic locale:** Arabic device/app locale with `isRTL={true}`. On Android, enable `android:supportsRtl="true"` in the host app when using RTL layouts.
3. **LTR regression:** `isRTL={false}` with the existing English configuration.
4. Verify title/description alignment, mixed Arabic/English punctuation, CTA order and actions, selector targeting, and automatic scrolling.
5. Test `actionPosition.horizontal` as `left`, `center`, and `right`. These are **physical positions**, not mirrored by `isRTL`.

For production, pass your app's direction state or `I18nManager.isRTL`; `isRTL` defaults to `false`. Switching it during an active tour can restart the provider's tutorial effect.

## Persistence and reset

The example uses AsyncStorage as the optional storage adapter. A positive `maxDisplayCount` persists the **number of presentations**, not per-step completion.

- **Restart Home/Profile Tutorial:** Uses `resetTutorial(tutorialId)` to reset and replay that tutorial.
- **Clear Tutorial Storage:** Uses `clearTutorialStorage()` to remove onboarding-owned count records without clearing unrelated app data.
- **Display-limit test:** Show a tutorial until its configured limit is reached, relaunch the app, and confirm the limit is still enforced.

Reset the relevant tutorial before repeating test scenarios.

## Targeting and scrolling checks

- `nativeID`, visible text, and `accessibilityLabel` must match mounted native views. `testID` is not interchangeable with `nativeID`.
- The native ID and accessibility-label test steps intentionally omit coordinate fallbacks, making failed selectors visible.
- The off-screen Home CTA should scroll into view before highlighting. Unmounted virtualized list items cannot be found by native traversal.
- For API-dependent targets, configure selector `waitMs` when the view may mount later. Avoid a coordinate fallback if you need to wait for the actual target.
- React Navigation route changes can precede native layout; test after screen readiness if a selector initially fails.

## Troubleshooting

| Symptom | Check |
|---|---|
| `TARGET_NOT_FOUND` | Route, exact selector value, mounted view, and layout readiness. Remove fallback while diagnosing. |
| `TARGET_NOT_VISIBLE` | Scroll container, clipping, target mounting, and available scroll space. |
| RTL layout not applied | Provider `isRTL` flag and full native rebuild with the intended SDK build. |
| Arabic CTAs still in English | Step-level labels may override `defaultCTAStyles`. |
| Card at unexpected side | `actionPosition.horizontal` remains physical; test on an Arabic-locale device. |
| Tutorial does not replay | `maxDisplayCount`, stored count, and `resetTutorial(tutorialId)`. |
| Native module unavailable | Autolinking, CocoaPods/Gradle configuration, and native rebuild. |
| Outdated TypeScript declarations | Confirm the installed package source and regenerate/reinstall the intended SDK build. |

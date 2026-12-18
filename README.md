# @noobdigital/react-native-smart-onboarding

**Native Spotlight, Guided Onboarding & Feature Discovery for React Native.**
 Create interactive spotlights, guided product tours, and feature walkthroughs to help users discover and understand your app. Configure tutorials centrally, highlight existing UI elements without additional wrappers, and control tutorial visibility with built-in persistence and display limits.

Built by Noob Digital for reusable onboarding, feature announcements, and guided product tours.

> **Core principle: Configure once at the application root. Target existing UI. Reuse tutorials across screens.**

## Preview

<h3 align="center">📱 iOS Preview</h3>
<p align="center">
  <img src="docs/screenshots/ios-welcome-spotlight.png" width="260" alt="iOS Welcome Spotlight" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/ios-profile-highlight.png" width="260" alt="iOS Profile Spotlight" />
</p>

<h3 align="center">🤖 Android Preview</h3>
<p align="center">
  <img src="docs/screenshots/android-welcome-spotlight.png" width="260" alt="Android Welcome Spotlight" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/android-profile-highlight.png" width="260" alt="Android Profile Spotlight" />
</p>

## Contents

- Why Smart Onboarding
- Installation
- Quick start
- Screen integration
- Targeting: four ways to find an element
- Visual customization
- Tutorial persistence and reset
- CTA analytics
- API reference
- Platform notes
- Troubleshooting
- Example application
- Contributing and support

## Why Smart Onboarding

- **Root-level configuration:** one `SmartOnboardingProvider` selects tutorials by `screenName`.
- **Four targeting mechanisms:** locate existing elements by **`nativeID`**, **visible text**, **`accessibilityLabel`**, or **coordinates** (relative and anchored geometry).
- **No mandatory onboarding wrappers:** existing views can be targeted without adding an `OnboardingTarget` component to every screen.
- **Native overlays:** UIKit on iOS and Android Views on Android.
- **Configurable presentation:** immersive/card layouts, shapes, colors, glow, typography, and CTA styles.
- **Persistent completion :** SDK-managed AsyncStorage tracking helps avoid replaying completed tutorials after app relaunch.
- **Display frequency control :** `maxDisplayCount` limits how many times a tutorial can be displayed.
- **Analytics-neutral:** CTA and completion callbacks belong to your app; no analytics vendor is built in.
- **Backend-ready:** tutorial objects can come from your configuration service after validation.

**What “no wrappers” means:** You do not need to instrument every component with an onboarding wrapper. Text selectors can work with existing visible text; `nativeID` and `accessibilityLabel` selectors depend on those attributes already being present on a native view. For unlabeled elements, use coordinates or add stable metadata where appropriate. The SDK cannot automatically infer the meaning of arbitrary UI elements.

## Installation

```bash
npm install @noobdigital/react-native-smart-onboarding
# or
yarn add @noobdigital/react-native-smart-onboarding
```

For iOS, install pods in the consuming app:

```bash
cd ios && pod install && cd ..
```

Rebuild after adding or changing native SDK code; a JavaScript reload is not sufficient.

**Compatibility:** The development sample uses React Native 0.86.0 (Fabric). The SDK aims to support both Old and New Architecture; test your specific React Native and platform versions before production rollout. No universal minimum-version matrix is certified here.

**Persistence dependency :** AsyncStorage is used internally by the SDK. Check the published package's dependency declarations and your consuming application's native installation before upgrading.

## Quick start

Define tutorials once at the application root:

```tsx
import React from 'react';
import {
  SmartOnboardingProvider,
  type Tutorial,
  type TutorialCTAEvent,
} from '@noobdigital/react-native-smart-onboarding';

const tutorials: Tutorial[] = [
  {
    id: 'home-tour',
    screen: 'HomeScreen',
    steps: [
      {
        title: 'Welcome',
        description: 'Explore the main features of this screen.',
        target: {
          mode: 'selector',
          selectors: [{ type: 'text', value: 'Welcome to Noob Digital' }],
          padding: 8,
          fallback: {
            mode: 'relative',
            x: 0.05, y: 0.18, width: 0.9, height: 0.12,
          },
        },
        presentation: 'immersive',
        style: { shape: 'roundedRectangle', borderColor: '#67C9FF' },
      },
    ],
  },
];

export function OnboardingRoot({ screenName, children }: {
  screenName: string;
  children: React.ReactNode;
}) {
  const onCTAPress = (event: TutorialCTAEvent) => {
    console.log('Tutorial CTA', event.action, event.label);
  };

  return (
    <SmartOnboardingProvider
      screenName={screenName}
      tutorials={tutorials}
      onCTAPress={onCTAPress}
      onComplete={(id: string, skipped: boolean) =>
        console.log('Tutorial complete', id, skipped)
      }
      onError={(error: unknown) => console.warn('Onboarding', error)}
    >
      {children}
    </SmartOnboardingProvider>
  );
}
```

## Screen integration

The provider receives the **current screen name**; it does not independently inspect React Navigation state. Keep route tracking at the root:

```tsx
import React, { useCallback, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { SmartOnboardingProvider, type Tutorial } from '@noobdigital/react-native-smart-onboarding';
import RootNavigator, { type RootStackParamList } from './src/navigation/RootNavigator';

const navigationRef = createNavigationContainerRef<RootStackParamList>();
const tutorials: Tutorial[] = []; // supply central tutorial configuration

export default function App() {
  const [screenName, setScreenName] = useState('');
  const syncRoute = useCallback(() => {
    if (navigationRef.isReady()) {
      setScreenName(navigationRef.getCurrentRoute()?.name ?? '');
    }
  }, []);

  return (
    <SmartOnboardingProvider screenName={screenName} tutorials={tutorials}>
      <NavigationContainer
        ref={navigationRef}
        onReady={syncRoute}
        onStateChange={syncRoute}
      >
        <RootNavigator />
      </NavigationContainer>
    </SmartOnboardingProvider>
  );
}
```

Native-stack navigation can update JS state before the destination native view is laid out. If a selector reports `TARGET_NOT_FOUND` during a transition, coordinate tutorial startup with screen readiness. `onStateChange` alone does not guarantee layout completion.

## Targeting: four ways to find an element

**Smart Onboarding supports four targeting mechanisms on iOS and Android.** All are configured through `TutorialStep.target`; none requires an onboarding wrapper.

| Mechanism | Target configuration | Best use | Important consideration |
|---|---|---|---|
| **1. `nativeID`** | `mode: 'selector'`, `type: 'nativeId'` | Stable identifiers already present on views | Must exist on the mounted native view; Paper/Fabric resolution differs. |
| **2. Visible text** | `mode: 'selector'`, `type: 'text'` | Existing labels without additional instrumentation | Text changes with localization or content updates. |
| **3. `accessibilityLabel`** | `mode: 'selector'`, `type: 'accessibilityLabel'` | Accessible controls and labeled elements | Requires a matching label exposed on a native view. |
| **4. Coordinates** | `mode: 'relative'` or `mode: 'anchor'` | Predictable regions or fallback targets | Geometry varies with device, safe area, and layout. |

### 1. Target by `nativeID`

```tsx
// Existing application UI; no onboarding wrapper required.
<TouchableOpacity nativeID="account-settings" onPress={openSettings}>
  <Text>Settings</Text>
</TouchableOpacity>
```

```ts
const target = {
  mode: 'selector' as const,
  selectors: [{ type: 'nativeId' as const, value: 'account-settings' }],
  padding: 8,
};
```

Prefer stable, unique identifiers where they already exist. `nativeID` is not interchangeable with `testID` on iOS.

### 2. Target by visible text

```tsx
<Text>Welcome to Noob Digital</Text>
```

```ts
const target = {
  mode: 'selector' as const,
  selectors: [{ type: 'text' as const, value: 'Welcome to Noob Digital' }],
  padding: 8,
};
```

This can target existing text without adding identifiers. Ensure the configured text matches the rendered language and content; test duplicate labels.

### 3. Target by `accessibilityLabel`

```tsx
<TouchableOpacity
  accessible
  accessibilityLabel="Account Settings"
  onPress={openSettings}
>
  <SettingsIcon />
</TouchableOpacity>
```

```ts
const target = {
  mode: 'selector' as const,
  selectors: [{ type: 'accessibilityLabel' as const, value: 'Account Settings' }],
  padding: 8,
};
```

Use existing accessibility metadata when available. Accessibility properties should primarily serve assistive technologies, not be changed solely to satisfy onboarding.

### 4. Target by coordinates

**Relative coordinates:** fractions of the selected coordinate space, not fixed pixels.

```ts
const relativeTarget = {
  mode: 'relative' as const,
  x: 0.05, y: 0.2, width: 0.9, height: 0.1,
  coordinateSpace: 'safeArea' as const,
};
```

**Anchored coordinates:** position a fixed-size region relative to a screen edge.

```ts
const anchorTarget = {
  mode: 'anchor' as const,
  horizontal: 'right' as const,
  vertical: 'top' as const,
  width: 48, height: 48,
  offsetX: -12, offsetY: 12,
};
```

Coordinates are useful when a stable selector is unavailable, but **are not guaranteed to identify the same element on every device**. Validate safe-area insets, orientation, font scaling, responsive layouts, and different screen sizes.

### Ordered selectors with coordinate fallback

Prefer stable metadata, then accessible labels or visible text. Provide a geometry fallback only when appropriate:

```ts
const target = {
  mode: 'selector' as const,
  selectors: [
    { type: 'nativeId' as const, value: 'account-settings' },
    { type: 'accessibilityLabel' as const, value: 'Account Settings' },
    { type: 'text' as const, value: 'Account Settings' },
  ],
  padding: 10,
  fallback: {
    mode: 'relative' as const,
    x: 0.05, y: 0.4, width: 0.9, height: 0.1,
  },
};
```

**Selector verification:** Temporarily remove `fallback` when debugging. Otherwise a successful coordinate fallback can conceal a failed selector. A target must be mounted, visible in the native hierarchy, and have measurable bounds when resolution occurs.

## Visual customization

Supported spotlight shapes: `rectangle`, `roundedRectangle`, `circle`. Presentation: `card` or `immersive`.

```ts
const step = {
  title: 'Feature spotlight',
  description: 'See what is new.',
  target: {
    mode: 'anchor' as const,
    horizontal: 'right' as const,
    vertical: 'top' as const,
    width: 52, height: 52,
  },
  presentation: 'immersive' as const,
  style: {
    shape: 'circle' as const,
    overlayOpacity: 0.8,
    borderColor: '#F59E0B',
    glowEnabled: true,
    glowColor: '#F59E0B',
    glowRadius: 18,
    titleColor: '#FCD34D',
    descriptionColor: '#FFFFFF',
  },
  ctaStyles: {
    finish: { label: 'Got it', backgroundColor: '#F59E0B', textColor: '#111827' },
  },
};
```

CTA themes can be configured globally (`defaultCTAStyles`), per tutorial (`ctaStyles`), or per step (`ctaStyles`). Specific button keys (`skip`, `back`, `next`, `finish`) override shared `default` fields. Some styling fields may not yet be implemented identically by both native renderers; verify on both platforms.

## Tutorial persistence and reset 

The SDK uses **AsyncStorage** to persist tutorial completion records. Completed tutorials can therefore remain completed across app relaunches. The consuming app does not need to build its own persistence adapter.

### Clear persisted tutorial data

Import the storage utility and call it when the user explicitly requests a reset, such as from a settings or development screen:

```tsx
import { Pressable, Text } from 'react-native';
import { clearTutorialStorage } from '@noobdigital/react-native-smart-onboarding';

<Pressable onPress={clearTutorialStorage} accessibilityRole="button">
  <Text>Clear Tutorial Storage</Text>
</Pressable>
```

`clearTutorialStorage()` is asynchronous. If your app needs to report success or handle storage errors, use an async handler with `try/catch`:

```tsx
const handleClearStorage = async () => {
  try {
    await clearTutorialStorage();
    console.log('Tutorial storage cleared');
  } catch (error) {
    console.warn('Unable to clear tutorial storage', error);
  }
};
```

**Important:** Clearing persisted data does not by itself guarantee that an already-mounted provider will immediately replay a tutorial. In-memory completion state and currently displayed overlays are separate concerns. Use the appropriate tutorial restart flow when an immediate replay is required.

### Reset a specific tutorial

 `resetTutorial()` for resetting one tutorial rather than clearing all persisted completion records. Consult the installed TypeScript declaration for its exact argument signature before integrating it; this README does not assume an unverified parameter shape.

### Limit tutorial display frequency with `maxDisplayCount`

`maxDisplayCount` controls the maximum number of times a tutorial may be displayed. This is useful for announcements that should appear a limited number of times rather than on every eligible visit.

For example, a limit of `3` means the tutorial should stop being eligible once its display count reaches three. Set the limit according to your onboarding or feature-announcement policy.



### Persistence behavior

- Completion records are managed by the SDK through AsyncStorage.
- `clearTutorialStorage()` is intended for clearing the SDK's persisted tutorial completion data, not unrelated application storage.
- Replaying a tutorial in the current session may also require refreshing the provider's in-memory state or using the application's existing restart mechanism.
- Use stable tutorial IDs. When changing onboarding content significantly, plan how existing completion records should be treated.
- When using `maxDisplayCount`, verify whether resetting a tutorial also resets its display counter in your installed SDK version.

## CTA analytics

```tsx
<SmartOnboardingProvider
  screenName={screenName}
  tutorials={tutorials}
  onCTAPress={(event) => {
    // Integrate with your application's analytics adapter.
    analytics.track('onboarding_cta_tap', {
      tutorial_id: event.tutorialId,
      screen_name: event.screenName,
      step_number: event.stepNumber,
      action: event.action,
      cta_label: event.label,
    });
  }}
  onComplete={(id, skipped) => {
    analytics.track('onboarding_completed', { tutorial_id: id, skipped });
  }}
>
  {children}
</SmartOnboardingProvider>
```

`analytics.track` is an **application-provided example**, not an SDK dependency. `onCTAPress` reports `skip`, `back`, `next`, or `finish`, along with the configured label, tutorial ID, screen, and step. `onComplete` reports completion or skipping. Keep analytics non-blocking and handle failures in the host app.

## API reference

| Export | Purpose |
|---|---|
| `SmartOnboardingProvider` | Root-level tutorial orchestration based on `screenName` |
| `showStep(step)` | Imperatively display a tutorial step; resolves `Promise<boolean>` |
| `hideTutorial()` | Hide the current native overlay; resolves `Promise<boolean>` |
| `clearTutorialStorage()`  Clear persisted tutorial completion records |
| `resetTutorial()`  Reset a specific tutorial; verify the installed declaration for its arguments |
| `Tutorial` / `TutorialStep` | Typed tutorial and step configuration |
| `TutorialTarget` / `TargetRect` | Selector and geometry target definitions |
| `SpotlightStyle` | Spotlight visual properties |
| `CTAStyle` / `CTATheme` | Per-button and shared CTA customization |
| `TutorialCTAEvent` | CTA event payload for analytics |

### Provider props

| Prop | Type | Notes |
|---|---|---|
| `screenName` | `string` | Must match a tutorial's `screen` |
| `tutorials` | `Tutorial[]` | Keep a stable array reference when possible |
| `children` | `React.ReactNode` | Application content/navigation |
| `defaultCTAStyles` | `CTATheme?` | Global CTA style overrides |
| `onCTAPress` | `(event: TutorialCTAEvent) => void` | Called on CTA interactions |
| `onComplete` | `(id: string, skipped: boolean) => void` | Called after completion/skip |
| `onError` | `(error: unknown) => void` | Handle native errors |

Tutorial completion is persisted and  Clearing persistent storage is not necessarily equivalent to resetting the currently mounted provider's in-memory state.

## Platform notes

- iOS uses a Swift native module and UIKit overlays; Android uses a Kotlin native module and Android Views.
- The sample has been exercised with React Native 0.86.0 Fabric; test older versions and Paper explicitly before claiming a supported range.
- No mandatory screen-level onboarding wrappers or refs. Existing identifiers are optional, not generated by the SDK.
- `nativeID`, visible text, and `accessibilityLabel` resolve against the native view hierarchy; matching behavior and accessibility exposure can differ between platforms.
- Coordinate targeting depends on geometry. Relative and anchored targets should be tested across device sizes and safe areas.
- Native selector matching requires the target to exist and have measurable bounds when the overlay is presented.
- AsyncStorage-backed completion tracking is managed in JavaScript and should be tested across app relaunches and app upgrades.

## Troubleshooting

**`TARGET_NOT_FOUND`:** Check the current route, selector value/case, mounted view, accessibility exposure, and layout readiness. Temporarily remove coordinate fallback to isolate selector behavior. On iOS, `nativeID` and `testID` are not interchangeable.

**Text selector fails:** Confirm the exact rendered text and locale; check whether multiple views display the same text.

**Coordinates highlight the wrong region:** Verify coordinate space, device dimensions, safe-area insets, orientation, and responsive layout. Prefer a stable selector when available.

**Tour appears only after Restart:** The destination native-stack screen may not be laid out when `screenName` changes. Confirm transition/readiness behavior before adding arbitrary timeouts.

**Tutorial does not replay after app relaunch :** This may be expected when its completion record is persisted or its `maxDisplayCount` limit has been reached. Check both before attempting a reset.

**Cleared storage but tutorial does not immediately restart :** Persistent storage and the mounted provider's current state may differ. Use the explicit restart flow for an immediate replay.

**TypeScript says `mode` does not exist on `TargetRect`:** The consuming app may be reading stale `.d.ts` output. Rebuild, repack, reinstall, and verify `TutorialStep.target: TutorialTarget` in installed declarations.

**Native module missing:** Confirm autolinking, pods/Gradle setup, and rebuild the app.

**Repeated analytics:** Ensure the host app does not attach duplicate listeners and review CTA handling across remounts.

## Example application

See `example/SampleApp` for Home/Profile navigation, text/`nativeID`/accessibility-label targets, circular spotlight, CTA callbacks, tutorial restart, and **Clear Tutorial Storage** control. Use scripts provided by its own `package.json`:

```bash
cd example/SampleApp
# install dependencies with the repo's package manager
# iOS: cd ios && pod install && cd ..
yarn ios
# or
yarn android
```

## Contributing and support

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md). For bug reports, include React Native version, architecture, OS/device, selector configuration and sanitized logs.

If the project helps you, support Noob Digital's open-source work.

## License

See [LICENSE](LICENSE) for the repository's license terms. Do not assume a license solely from npm badges if the repository has not yet added the license file.

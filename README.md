# @noobdigital/react-native-smart-onboarding

[![npm version](https://img.shields.io/npm/v/@noobdigital/react-native-smart-onboarding.svg)](https://www.npmjs.com/package/@noobdigital/react-native-smart-onboarding)
[![npm downloads](https://img.shields.io/npm/dm/@noobdigital/react-native-smart-onboarding.svg)](https://www.npmjs.com/package/@noobdigital/react-native-smart-onboarding)
[![license](https://img.shields.io/npm/l/@noobdigital/react-native-smart-onboarding.svg)](LICENSE)
![platforms](https://img.shields.io/badge/platforms-iOS%20%7C%20Android-blue)

**Native, configurable feature discovery and guided onboarding for React Native.** Define tutorials centrally, map them to navigation screens, and highlight existing UI elements without adding onboarding wrappers to each screen.

Built by Noob Digital for reusable onboarding, feature announcements and guided product tours.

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

- [Why Smart Onboarding](#why-smart-onboarding)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Screen integration](#screen-integration)
- [Targeting](#targeting)
- [Visual customization](#visual-customization)
- [CTA analytics](#cta-analytics)
- [API reference](#api-reference)
- [Platform notes](#platform-notes)
- [Troubleshooting](#troubleshooting)
- [Example application](#example-application)
- [Contributing and support](#contributing-and-support)

## Why Smart Onboarding

- **Configure at the root:** a single `SmartOnboardingProvider` can select tutorials by `screenName`.
- **Native overlays:** spotlight cutouts and CTA controls render using UIKit on iOS and Android Views on Android.
- **No mandatory component wrappers:** target existing text or native metadata; use geometry when necessary.
- **Configurable presentation:** immersive/card layouts, shapes, colors, glow, typography, and CTA styles.
- **Analytics-neutral:** your application receives CTA and completion callbacks; the package does not send events to an analytics vendor.
- **Backend-ready configuration:** tutorial objects can be supplied by an application's configuration service after validation.

> **Scope:** This SDK discovers UI elements that are present in the native hierarchy. It cannot infer the meaning or position of an arbitrary unlabeled component. `nativeID` and `accessibilityLabel` selectors require those values to already exist on the target native view.

## Installation

```bash
npm install @noobdigital/react-native-smart-onboarding
# or
yarn add @noobdigital/react-native-smart-onboarding
```

For iOS, install pods in the consuming application:

```bash
cd ios && pod install && cd ..
```

Rebuild the app after adding or changing native SDK code. A JavaScript reload is not sufficient.

**Compatibility:** The sample in development uses React Native 0.86.0 (Fabric). The SDK aims to support both Old and New Architecture; verify your specific React Native and platform versions before production rollout. No universal minimum-version matrix has been certified here.

## Quick start

Configure a tutorial at the application root:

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
          fallback: { mode: 'relative', x: 0.05, y: 0.18, width: 0.9, height: 0.12 },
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

The provider receives the **current screen name**. It does not independently inspect React Navigation state.

With React Navigation, keep route tracking at the root:

```tsx
import React, { useCallback, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { SmartOnboardingProvider, type Tutorial } from '@noobdigital/react-native-smart-onboarding';
import RootNavigator, { type RootStackParamList } from './src/navigation/RootNavigator';

const navigationRef = createNavigationContainerRef<RootStackParamList>();
const tutorials: Tutorial[] = []; // supply your central tutorial configuration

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

Native-stack navigation can update JS state before the destination view is fully laid out. If a selector reports `TARGET_NOT_FOUND` during a transition, coordinate tutorial startup with screen readiness. Avoid assuming `onStateChange` means native layout is complete.

## Targeting

All target modes are configured on `TutorialStep.target`.

| Mode | Example | Considerations |
|---|---|---|
| `selector` / `text` | `Smart Onboarding` | No identifier required; exact text may change with localization. |
| `selector` / `accessibilityLabel` | `Account settings card` | Matches an existing accessibility label on a mounted view. |
| `selector` / `nativeId` | `home-feature-icon` | Matches an existing React Native `nativeID`; native implementation differs by architecture. |
| `relative` | Fractional `x`, `y`, `width`, `height` | Screen/layout-dependent fallback. |
| `anchor` | Top-right, 48×48 | Useful for predictable screen-edge controls. |

Ordered selector example:

```ts
const target = {
  mode: 'selector' as const,
  selectors: [
    { type: 'nativeId' as const, value: 'account-settings' },
    { type: 'accessibilityLabel' as const, value: 'Account Settings' },
    { type: 'text' as const, value: 'Account Settings' },
  ],
  padding: 10,
  fallback: { mode: 'relative' as const, x: 0.05, y: 0.4, width: 0.9, height: 0.1 },
};
```

Relative and anchor examples:

```ts
const relativeTarget = {
  mode: 'relative' as const,
  x: 0.05, y: 0.2, width: 0.9, height: 0.1,
  coordinateSpace: 'safeArea' as const,
};
const anchorTarget = {
  mode: 'anchor' as const,
  horizontal: 'right' as const,
  vertical: 'top' as const,
  width: 48, height: 48, offsetX: -12, offsetY: 12,
};
```

**Selector verification:** Temporarily omit `fallback` when diagnosing an identifier. Otherwise a successful coordinate fallback can hide a failed selector.

## Visual customization

Supported shapes: `rectangle`, `roundedRectangle`, `circle`. Presentation: `card` or `immersive`.

```ts
const step = {
  title: 'Feature spotlight',
  description: 'See what is new.',
  target: { mode: 'anchor' as const, horizontal: 'right' as const, vertical: 'top' as const, width: 52, height: 52 },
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

CTA themes can be specified globally (`defaultCTAStyles`), per tutorial (`ctaStyles`), or per step (`ctaStyles`). Specific button keys (`skip`, `back`, `next`, `finish`) override shared `default` fields. Some styling fields are declared in TypeScript but may not yet be implemented identically by both native renderers; verify on both platforms.

## CTA analytics

```tsx
<SmartOnboardingProvider
  screenName={screenName}
  tutorials={tutorials}
  onCTAPress={(event) => {
    // Integrate with your app's analytics adapter.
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

`analytics.track` is an **application-provided example**, not an SDK dependency. `onCTAPress` reports `skip`, `back`, `next`, or `finish`, with the configured label, tutorial ID, screen, and step. `onComplete` reports tutorial completion or skipping. Keep analytics non-blocking and handle failures in the host app.

## API reference

| Export | Purpose |
|---|---|
| `SmartOnboardingProvider` | Root-level tutorial orchestration based on `screenName` |
| `showStep(step)` | Imperatively display a tutorial step; resolves `Promise<boolean>` |
| `hideTutorial()` | Hide the current native overlay; resolves `Promise<boolean>` |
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

Tutorials are tracked as completed by ID in the provider's in-memory lifetime. Restart behavior in the demo uses a new tutorial ID; this is not durable cross-launch persistence. Implement your own versioned completion policy if persistence is required.

## Platform notes

- iOS uses a Swift native module and UIKit overlays; Android uses a Kotlin native module and Android Views.
- The sample has been exercised with React Native 0.86.0 Fabric; compatibility with older React Native versions and Paper should be tested explicitly before claiming a supported range.
- No mandatory screen-level onboarding wrappers or refs. Existing identifiers are optional, not generated by the SDK.
- For native selector matching, the target must exist and have measurable bounds when the overlay is presented.

## Troubleshooting

**`TARGET_NOT_FOUND`**: Check the current route, selector value/case, mounted view, and layout readiness. Temporarily remove coordinate fallback to isolate selector behavior. On iOS, `nativeID` and `testID` are not interchangeable.

**Tour appears only after Restart**: The destination native-stack screen may not be laid out when `screenName` changes. Confirm transition/readiness behavior before adding arbitrary timeouts.

**TypeScript says `mode` does not exist on `TargetRect`**: The consuming app may be reading stale `.d.ts` output. Rebuild, repack, reinstall and verify `TutorialStep.target: TutorialTarget` in installed declarations.

**Native module missing**: Confirm autolinking, pods/Gradle setup, and rebuild the app.

**Repeated analytics**: Ensure the host app does not attach duplicate listeners and review CTA handling across remounts.

## Example application

See `example/SampleApp` for Home/Profile navigation, text/nativeID/accessibility-label targets, circular spotlight, CTA callbacks and restart demonstration. Use the scripts provided by its own `package.json`:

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

If the project helps you, [support Noob Digital's open-source work](https://buymeacoffee.com/maheshvirus).

## License

See [LICENSE](LICENSE) for the repository's license terms. Do not assume a license solely from npm badges if the repository has not yet added the license file.

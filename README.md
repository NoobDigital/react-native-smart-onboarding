# @noobdigital/react-native-smart-onboarding

**Native Spotlight, Guided Onboarding & Feature Discovery for React Native**

Create interactive spotlights, guided product tours, and feature walkthroughs. Configure tutorials centrally, highlight existing UI without onboarding wrappers, automatically scroll mounted off-screen targets into view, optionally wait for asynchronously rendered targets, control display frequency with optional persistence, and present tutorial content in right-to-left (RTL) layouts.

Built by Noob Digital for reusable onboarding, feature announcements, and guided product tours.

> **Configure once at the application root. Target existing UI. Reuse tutorials across screens.**

## Preview

### iOS Preview

<p align="center">
  <img src="docs/screenshots/ios-welcome-spotlight.png" width="180" alt="iOS welcome spotlight" />
  &nbsp;
  <img src="docs/screenshots/ios-profile-highlight.png" width="180" alt="iOS profile spotlight" />
  &nbsp;
  <img src="docs/screenshots/ios-isRTL.png" width="180" alt="iOS automatic scrolling spotlight" />
</p>

### Android Preview

<p align="center">
  <img src="docs/screenshots/android-welcome-spotlight.png" width="180" alt="Android welcome spotlight" />
  &nbsp;
  <img src="docs/screenshots/android-profile-highlight.png" width="180" alt="Android profile spotlight" />
  &nbsp;
  <img src="docs/screenshots/android-auto-scroll-spotlight.png" width="180" alt="Android automatic scrolling spotlight" />
</p>

## Contents

- Why Smart Onboarding
- Installation
- Quick start
- Screen integration
- Targeting: four ways to find an element
- Automatic scrolling
- Waiting for asynchronously rendered targets
- Right-to-left (RTL) and Arabic content
- Visual customization
- Tutorial persistence and reset
- CTA analytics
- API reference
- Platform notes
- Troubleshooting
- Example application
- Contributing and support

## Why Smart Onboarding

- **Root-level configuration:** One `SmartOnboardingProvider` selects tutorials using `screenName`.
- **Four targeting mechanisms:** Existing `nativeID`, visible text, `accessibilityLabel`, or coordinates (relative rectangles and anchored geometry).
- **No mandatory wrappers:** Target existing views without adding an `OnboardingTarget` component to each screen.
- **Automatic scrolling:** Bring mounted off-screen selector targets into view in supported scroll containers before displaying the spotlight.
- **Optional target waiting:** Use `waitMs` for API-dependent views that mount after a screen opens; existing selectors retain immediate-failure behavior by default.
- **RTL presentation (v0.5.0):** Opt into RTL text alignment and CTA layout through `isRTL`, with an optional per-step override. Arabic strings are supplied by your app.
- **Native overlays:** UIKit on iOS and Android Views on Android.
- **Customizable presentation:** Immersive/card layouts, shapes, colors, glow, typography, and CTA themes.
- **Optional persistence:** Provide a storage adapter, such as AsyncStorage, to retain display counts across launches.
- **Display frequency control:** `maxDisplayCount` limits tutorial presentations.
- **Analytics-neutral:** CTA and completion callbacks integrate with your own analytics.
- **Backend-ready:** Tutorial configurations can be supplied by your service after validation.

**What “no wrappers” means:** You do not need to wrap each target in an onboarding-specific component. Text selectors can match existing text; `nativeID` and `accessibilityLabel` require corresponding metadata on a native view. For unlabeled elements, use coordinates or add stable metadata where appropriate. The SDK cannot infer the meaning of arbitrary UI elements.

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

Rebuild the app after adding or changing native SDK code. A Metro reload alone is not sufficient.

**Compatibility:** The example app uses React Native 0.86.0 with Fabric. The native selector paths account for Paper and Fabric; validate the specific React Native version, architecture, and device combinations used by your application. No universal minimum-version matrix is certified here.

## Quick start

Define tutorials at the application root:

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
      onComplete={(id, skipped) => console.log('Tutorial complete', id, skipped)}
      onError={(error) => console.warn('Onboarding', error)}
    >
      {children}
    </SmartOnboardingProvider>
  );
}
```

## Screen integration

The provider receives the current screen name. It does not independently inspect React Navigation state. Keep route tracking at the root:

```tsx
import React, { useCallback, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { SmartOnboardingProvider, type Tutorial } from '@noobdigital/react-native-smart-onboarding';
import RootNavigator, { type RootStackParamList } from './src/navigation/RootNavigator';

const navigationRef = createNavigationContainerRef<RootStackParamList>();
const tutorials: Tutorial[] = []; // Replace with your central tutorial configuration.

export default function App() {
  const [screenName, setScreenName] = useState('');
  const syncRoute = useCallback(() => {
    if (navigationRef.isReady()) {
      setScreenName(navigationRef.getCurrentRoute()?.name ?? '');
    }
  }, []);

  return (
    <SmartOnboardingProvider screenName={screenName} tutorials={tutorials}>
      <NavigationContainer ref={navigationRef} onReady={syncRoute} onStateChange={syncRoute}>
        <RootNavigator />
      </NavigationContainer>
    </SmartOnboardingProvider>
  );
}
```

Native-stack navigation may update JavaScript state before the destination native view is laid out. If a selector reports `TARGET_NOT_FOUND` during a transition, coordinate tutorial startup with screen readiness or opt into target waiting using `waitMs`. `onStateChange` alone does not guarantee layout completion.

## Targeting: four ways to find an element

All targets are configured through `TutorialStep.target`; none requires an onboarding wrapper.

| Mechanism | Configuration | Best use | Consideration |
|---|---|---|---|
| **`nativeID`** | `mode: 'selector'`, `type: 'nativeId'` | Stable native identifiers | The view must be mounted; Paper/Fabric resolution differs. |
| **Visible text** | `mode: 'selector'`, `type: 'text'` | Existing labels | Text may change with localization or content updates. |
| **`accessibilityLabel`** | `mode: 'selector'`, `type: 'accessibilityLabel'` | Accessible controls | Requires matching native accessibility metadata. |
| **Coordinates** | `mode: 'relative'` or `mode: 'anchor'` | Predictable regions or fallbacks | Geometry varies by device, layout, and safe area. |

### 1. Target by `nativeID`

```tsx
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

Prefer stable, unique identifiers. `nativeID` and `testID` should not be treated as interchangeable.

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

The configured value must match rendered content. Test localized and duplicate labels.

### 3. Target by `accessibilityLabel`

```tsx
<TouchableOpacity accessible accessibilityLabel="Account Settings" onPress={openSettings}>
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

Accessibility metadata should primarily serve assistive technologies, not be changed solely for onboarding.

### 4. Target by coordinates

Relative coordinates are fractions of the selected coordinate space, not fixed pixels:

```ts
const relativeTarget = {
  mode: 'relative' as const,
  x: 0.05, y: 0.2, width: 0.9, height: 0.1,
  coordinateSpace: 'safeArea' as const,
};
```

Anchored coordinates position a fixed-size region relative to a screen edge:

```ts
const anchorTarget = {
  mode: 'anchor' as const,
  horizontal: 'right' as const,
  vertical: 'top' as const,
  width: 48, height: 48,
  offsetX: -12, offsetY: 12,
};
```

Coordinates are **not guaranteed to identify the same element on every device**. Validate safe-area insets, orientation, font scaling, and responsive layouts.

### Ordered selectors with coordinate fallback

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

Temporarily remove `fallback` when debugging selector resolution; otherwise a coordinate fallback can conceal a failed selector. Do not configure a coordinate fallback for an API-dependent selector that must wait for its actual view to mount.

## Automatic scrolling

When a **mounted selector target** is outside the visible viewport, Smart Onboarding attempts to scroll it into view before showing the spotlight. No extra onboarding wrapper, scroll ref, or JavaScript configuration is required.

```tsx
<ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
  <Text>Explore the screen</Text>
  {/* Other screen content */}
  <Pressable nativeID="advanced-features" collapsable={false} onPress={openFeatures}>
    <Text>Explore Advanced Features</Text>
  </Pressable>
</ScrollView>
```

```ts
const step = {
  title: 'Discover more',
  description: 'Explore advanced features below.',
  target: {
    mode: 'selector' as const,
    selectors: [{ type: 'nativeId' as const, value: 'advanced-features' }],
    padding: 10,
  },
};
```

**Behavior and limits:**

- Already-visible targets are highlighted without an intentional scroll.
- Mounted off-screen targets can be brought into view in supported native scroll containers, including React Native `ScrollView` and mounted `FlatList` content.
- Scrolling is bounded by the scroll container's available content and insets. A target at the very end of a list may need sufficient bottom content padding for comfortable spotlight spacing.
- **Virtualized `FlatList` items that have not mounted cannot be discovered by native selector traversal.** Automatic index-based scrolling is not provided.
- Nested/custom scrolling, clipping, and platform-specific timing should be validated in the consuming app. If a target cannot be made visible, the native module may report `TARGET_NOT_VISIBLE`.
- Automatic scrolling applies to selector targets, not coordinate-based regions.

## Waiting for asynchronously rendered targets

A selector target may not exist when its tutorial step begins, for example when an Add to Cart button is rendered after a product-details API response. Set `waitMs` on that step's selector target to retry until it mounts.

```tsx
const productTour: Tutorial = {
  id: 'product-details-tour',
  screen: 'ProductDetailsScreen',
  steps: [
    {
      title: 'Save to favourites',
      description: 'Save this product for later.',
      target: { mode: 'selector', selectors: [{ type: 'nativeId', value: 'favourite-icon' }] },
    },
    {
      title: 'Add to Cart',
      description: 'Add this product to your cart.',
      target: {
        mode: 'selector',
        selectors: [{ type: 'nativeId', value: 'add-to-cart-button' }],
        padding: 10,
        waitMs: 8000,
      },
    },
  ],
};
```

Put `nativeID="add-to-cart-button"` on the **loaded control**, not a skeleton or placeholder. No API, Redux, or loading-state integration is required; the SDK checks the mounted native hierarchy.

| `waitMs` | Behavior |
|---|---|
| Omitted | **0 ms**: existing immediate-failure behavior |
| `0` | Disable retries explicitly |
| `5000` | Retry missing targets for up to approximately 5 seconds |
| `8000` | Allow a slower API/UI render up to approximately 8 seconds |

- Only selector targets support `waitMs`; coordinate targets do not wait.
- Only `TARGET_NOT_FOUND` is retried, at approximately 250 ms intervals. `TARGET_NOT_VISIBLE` and other errors are not retried.
- When advancing to a missing target, the previous spotlight is hidden after the first failed lookup. The new spotlight appears when the target is mounted and resolved.
- During this waiting period, Android hardware Back is passed through to the host app instead of being consumed by an invisible tutorial.
- If the target does not appear before the timeout, the tutorial ends and `onError` receives the failure. The SDK does not automatically skip to another step.
- Pending retry delays are cancelled when the provider effect is cleaned up, such as after a screen change.
- The implementation caps positive wait durations at 60,000 ms. The deadline limits retries; an individual native operation may take additional time.
- **Do not set `fallback` on an API-dependent target if you want it to wait.** Native coordinate fallback may resolve immediately and prevent retries.
- Waiting does not make an unmounted virtualized `FlatList` item discoverable unless the app renders that item.

Existing tutorials need no changes: leaving `waitMs` unspecified preserves their previous missing-target behavior.

## Right-to-left (RTL) and Arabic content (v0.5.0)

Smart Onboarding accepts Arabic and other Unicode text in tutorial titles, descriptions, and CTA labels. **The SDK does not translate content or detect language.** The consuming app supplies localized strings and explicitly opts into RTL presentation.

### Enable RTL at the provider

```tsx
import { I18nManager } from 'react-native';

<SmartOnboardingProvider
  screenName={screenName}
  tutorials={localizedTutorials}
  isRTL={I18nManager.isRTL}
>
  {children}
</SmartOnboardingProvider>
```

`isRTL` is optional and **defaults to `false` (LTR)** for backward compatibility. If your app manages direction separately from `I18nManager`, pass its own boolean instead. The flag affects the native tutorial presentation, not the host application's layout direction.

### Supply Arabic strings and CTA labels

```ts
const arabicTour: Tutorial = {
  id: 'home-ar-tour',
  screen: 'HomeScreen',
  steps: [{
    title: 'مرحباً بك',
    description: 'اكتشف ميزات التطبيق.',
    target: {
      mode: 'selector',
      selectors: [{ type: 'nativeId', value: 'home-feature' }],
    },
    ctaStyles: {
      skip: { label: 'تخطي' },
      back: { label: 'السابق' },
      next: { label: 'التالي' },
      finish: { label: 'تم' },
    },
  }],
};
```

The built-in fallback CTA labels remain English (`Skip`, `Back`, `Next`, `Done`), so localize labels in `defaultCTAStyles`, tutorial `ctaStyles`, or step `ctaStyles` as needed. More-specific CTA labels override shared defaults.

### Override direction for an individual step

```ts
const step: TutorialStep = {
  title: 'English-only walkthrough',
  description: 'This step uses LTR inside an RTL tour.',
  isRTL: false,
  target: { mode: 'anchor', horizontal: 'right', vertical: 'top', width: 48, height: 48 },
};
```

`step.isRTL` takes precedence over the provider's `isRTL`. `showStep(step)` can also receive `isRTL` directly; if omitted, the native step uses LTR.

### What RTL changes and what it does not

- RTL changes native title/description alignment and CTA row direction on Android and iOS. Mixed-language rendering follows platform text behavior.
- **Spotlight target coordinates and card placement remain physical.** `left` still means screen-left and `right` still means screen-right; neither anchor positions nor `actionPosition.horizontal` are automatically mirrored.
- Selector targeting (`nativeId`, `accessibilityLabel`, `text`) continues to resolve actual native views. For text selectors, the value must match the rendered localized text exactly. Prefer stable `nativeID` for localized screens.
- RTL does not change scrolling, retry timing, storage, or callback semantics.
- On Android, ensure the consuming application's manifest enables RTL (`android:supportsRtl="true"`) when the application uses RTL layouts. The SDK does not modify your manifest.
- If `isRTL` changes while a provider is mounted, its tutorial effect restarts; avoid changing it mid-tour unless a restart is acceptable.
- Validate on actual Arabic-locale Android and iOS devices, not only with `isRTL={true}` on an English-locale device. Test `actionPosition.horizontal` at `left`, `center`, and `right`, mixed English/Arabic text, and CTA navigation.

## Visual customization

Supported shapes: `rectangle`, `roundedRectangle`, `circle`. Presentation modes: `card`, `immersive`.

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

CTA themes can be configured globally (`defaultCTAStyles`), per tutorial (`ctaStyles`), or per step (`ctaStyles`). Button-specific keys (`skip`, `back`, `next`, `finish`) override shared `default` fields. Some styling options may differ between native renderers; verify on both platforms.

## Tutorial persistence and reset

The provider supports an optional `storage` adapter. Supply AsyncStorage to persist display counts across app relaunches. Without storage, counts and completion state are held in memory for the provider's lifetime.

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';

<SmartOnboardingProvider screenName={screenName} tutorials={tutorials} storage={AsyncStorage}>
  {children}
</SmartOnboardingProvider>
```

Install and configure AsyncStorage in your application if you use this option. The SDK's storage adapter interface also supports other implementations exposing `getItem`, `setItem`, and `removeItem`.

### Limit presentations with `maxDisplayCount`

```ts
const tutorial = {
  id: 'feature-tour',
  screen: 'HomeScreen',
  maxDisplayCount: 3,
  steps: [/* your steps */],
};
```

A positive `maxDisplayCount` limits how many times the tutorial can be presented. A value of `0`, or omitting the property, leaves the tutorial unlimited. With a storage adapter, the count persists across app launches. The count is recorded when the tutorial is first shown, not only when it is completed.

### Reset a specific tutorial

```tsx
import { resetTutorial } from '@noobdigital/react-native-smart-onboarding';

const restartHomeTour = async () => {
  try {
    await resetTutorial('home-tour');
  } catch (error) {
    console.warn('Unable to restart tutorial', error);
  }
};
```

`resetTutorial(tutorialId)` clears that tutorial's in-memory state and stored count (when storage is configured), then triggers reevaluation of the active screen.

### Clear tutorial storage

```tsx
import { clearTutorialStorage } from '@noobdigital/react-native-smart-onboarding';

const handleClearStorage = async () => {
  try {
    await clearTutorialStorage();
    console.log('Tutorial storage cleared');
  } catch (error) {
    console.warn('Unable to clear tutorial storage', error);
  }
};
```

`clearTutorialStorage()` clears the onboarding-owned indexed count keys and resets in-memory state. It does **not** clear unrelated application storage. Both reset helpers require a mounted `SmartOnboardingProvider`.

**Note:** This API tracks presentation counts when a display limit is configured; it is not a general-purpose persisted per-step completion database. With no display limit, the provider's completed-tutorial state is in memory.

## CTA analytics

```tsx
<SmartOnboardingProvider
  screenName={screenName}
  tutorials={tutorials}
  onCTAPress={(event) => {
    // analytics is supplied by your application, not by the SDK.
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

`onCTAPress` reports `skip`, `back`, `next`, or `finish`, with the label, tutorial ID, screen, and step. `onComplete` reports completion or skipping. Analytics integration belongs to the host app.

## API reference

| Export | Purpose |
|---|---|
| `SmartOnboardingProvider` | Root-level tutorial orchestration based on `screenName` |
| `showStep(step)` | Imperatively display a step; returns `Promise<boolean>`; optional `step.isRTL` |
| `hideTutorial()` | Hide the native overlay; returns `Promise<boolean>` |
| `resetTutorial(tutorialId)` | Reset one tutorial's count and in-memory state |
| `clearTutorialStorage()` | Clear onboarding-owned stored counts and in-memory state |
| `Tutorial` / `TutorialStep` | Typed tutorial configuration; `TutorialStep.isRTL?: boolean` |
| `TutorialTarget` / `TargetRect` | Selector and geometry targets; selector targets optionally accept `waitMs` |
| `SpotlightStyle` | Spotlight appearance |
| `CTAStyle` / `CTATheme` | CTA customization and localized labels |
| `TutorialCTAEvent` | CTA analytics payload |
| `OnboardingStorage` | Optional storage adapter interface |

### Provider props

| Prop | Type | Notes |
|---|---|---|
| `screenName` | `string` | Must match a tutorial's `screen` |
| `tutorials` | `Tutorial[]` | Prefer a stable array reference |
| `children` | `React.ReactNode` | Application content/navigation |
| `isRTL` | `boolean?` | Optional RTL tutorial presentation; defaults to `false`; can be overridden by `step.isRTL` |
| `defaultCTAStyles` | `CTATheme?` | Global CTA style overrides |
| `storage` | `OnboardingStorage?` | Optional persistent count storage |
| `onCTAPress` | `(event: TutorialCTAEvent) => void` | CTA interactions |
| `onComplete` | `(id: string, skipped: boolean) => void` | Completion or skip |
| `onError` | `(error: unknown) => void` | Error reporting |

## Platform notes

- iOS uses a Swift native module and UIKit overlays; Android uses a Kotlin native module and Android Views.
- The sample uses React Native 0.86.0 Fabric. Validate Paper and Fabric on the React Native versions you support.
- No mandatory screen-level onboarding wrappers or scroll refs are required.
- `nativeID`, visible text, and `accessibilityLabel` resolve against the native view hierarchy; matching behavior can differ between platforms.
- Selector targeting requires mounted views with measurable bounds. Off-screen mounted targets may be scrolled into view; unmounted virtualized targets cannot be resolved.
- Optional `waitMs` retries missing selector targets without changing the native module APIs.
- Coordinate targeting depends on screen geometry and safe areas. RTL does not mirror physical coordinates.
- RTL presentation is explicit through `isRTL`; localized strings and Android host-app RTL configuration are the consuming application's responsibility.
- Persistent display counts require the optional storage adapter.

## Troubleshooting

**`TARGET_NOT_FOUND`:** Check the route, selector value/case, mounted view, accessibility exposure, and layout readiness. Remove coordinate fallback temporarily to isolate selector failures. For delayed API content, set `waitMs` on the selector.

**Waiting doesn't happen:** Verify that `waitMs` is positive, the selector has no coordinate fallback, and the target is mounted only when the real content is ready. Omitted `waitMs` defaults to `0`.

**Waiting times out:** Confirm the API rendered the target with the expected selector value before the configured timeout. The tutorial stops and reports an error rather than silently skipping the step.

**`TARGET_NOT_VISIBLE`:** Confirm the target is mounted, inside a supported scroll container, and that sufficient scrolling range exists. For an item at the bottom, check content padding and safe-area insets. An unmounted `FlatList` item cannot be located by selector traversal. `waitMs` does not retry this error.

**Spotlight clipped near the bottom:** Ensure the scroll container can scroll far enough to expose the full target and spotlight padding. Add appropriate bottom content padding in the application when the target is the last item.

**Text selector fails:** Verify exact rendered text and locale; check for duplicate labels. Arabic tutorial copy does not automatically translate the target view's text.

**RTL not applied:** Pass `isRTL={true}` or `isRTL={I18nManager.isRTL}` to the provider. The default is `false`; merely passing Arabic strings does not enable RTL layout.

**Arabic CTA labels still show English:** Configure translated `skip`, `back`, `next`, and `finish` labels. Check step-level `ctaStyles` because they override provider defaults.

**RTL card appears at the wrong edge:** `actionPosition.horizontal` uses physical `left`/`center`/`right`; it does not mirror automatically. Rebuild native code after upgrading and test on an Arabic-locale device.

**Coordinates highlight the wrong region:** Check coordinate space, device size, safe-area insets, orientation, and responsive layout. `isRTL` does not mirror coordinates.

**Tour appears only after Restart:** Native-stack transitions may finish after `screenName` changes. Coordinate startup with screen readiness; `waitMs` can help with short selector-mount delays.

**Tutorial does not replay:** Check `maxDisplayCount`, stored count, and the provider's in-memory completion state. Use `resetTutorial(id)` for an immediate reset of a specific tutorial.

**TypeScript says `mode`, `waitMs`, or `isRTL` does not exist:** Rebuild, repack, reinstall, and verify that the installed declarations expose the v0.5.0 types.

**Native module missing:** Check autolinking, CocoaPods/Gradle setup, and rebuild the app.

**Repeated analytics:** Check for duplicate host listeners or provider remounts.

## Example application

See `example/SampleApp` for Home/Profile navigation, text/`nativeID`/accessibility-label targets, circular spotlights, automatic scrolling to an off-screen CTA, CTA callbacks, tutorial restart, and storage clearing. To test v0.5.0 RTL, pass `isRTL={true}` and Arabic tutorial/CTA strings; retain selector values matching the actual screen UI.

```bash
cd example/SampleApp
# Install dependencies with the repository's package manager.
# iOS: cd ios && pod install && cd ..
yarn ios
# or
yarn android
```

## Contributing and support

See CONTRIBUTING.md and CHANGELOG.md. For bug reports, include your React Native version, architecture (Paper/Fabric), OS/device, selector configuration, RTL setting, and sanitized logs.

If the project helps you, consider supporting Noob Digital's open-source work.

## License

See LICENSE for the repository's license terms.

# @noobdigital/react-native-smart-onboarding

[![npm version](https://img.shields.io/npm/v/@noobdigital/react-native-smart-onboarding)](https://www.npmjs.com/package/@noobdigital/react-native-smart-onboarding)
[![license](https://img.shields.io/npm/l/@noobdigital/react-native-smart-onboarding)](https://github.com/NoobDigital/react-native-smart-onboarding/blob/main/LICENSE)
[![platforms](https://img.shields.io/badge/platforms-iOS%20%7C%20Android-lightgrey)](#requirements-and-compatibility)

**Native product tours for React Native. Configure once, target the UI you already have.**

Smart Onboarding is a native-powered guided tour SDK for React Native. Define every tutorial in one place at the application root, point each step at existing views by `nativeID`, visible text, `accessibilityLabel`, or coordinates, and let the SDK handle the parts of production tours that usually end up as custom app code: scrolling off-screen targets into view, waiting for API-driven content, controlling how often a tour appears, and presenting content in right-to-left languages such as Arabic.

Overlays are rendered natively (UIKit on iOS, Android Views on Android), and analytics stay under your control through simple callbacks. The SDK collects no data.

Built by Noob Digital for reusable onboarding, feature announcements, and guided product tours.

> **Configure once at the application root. Target existing UI. Reuse tutorials across screens.**

## At a glance

| | |
|---|---|
| **Platforms** | iOS (Swift, UIKit overlays) and Android (Kotlin, Android Views) |
| **Architecture** | Selector resolution accounts for both Paper and Fabric; validate your own version and architecture |
| **Runtime dependencies** | No third-party runtime dependencies |
| **Persistence** | Optional, through a storage adapter you provide (for example AsyncStorage) |
| **Network access** | None, except iOS loading of a step's `image` (HTTPS only) |
| **Telemetry** | None. Analytics are delivered through callbacks to your own code |
| **Permissions** | None required |
| **Expo** | Contains native code. Not usable in Expo Go; use a development build or the bare workflow |
| **License** | See [LICENSE](https://github.com/NoobDigital/react-native-smart-onboarding/blob/main/LICENSE) |

## Preview

### iOS

<p align="center">
  <img src="https://raw.githubusercontent.com/NoobDigital/react-native-smart-onboarding/main/docs/screenshots/ios-welcome-spotlight.png" width="180" alt="iOS welcome spotlight" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/NoobDigital/react-native-smart-onboarding/main/docs/screenshots/ios-profile-highlight.png" width="180" alt="iOS profile spotlight" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/NoobDigital/react-native-smart-onboarding/main/docs/screenshots/ios-isRTL.png" width="180" alt="iOS right-to-left Arabic spotlight" />
</p>

### Android

<p align="center">
  <img src="https://raw.githubusercontent.com/NoobDigital/react-native-smart-onboarding/main/docs/screenshots/android-welcome-spotlight.png" width="180" alt="Android welcome spotlight" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/NoobDigital/react-native-smart-onboarding/main/docs/screenshots/android-profile-highlight.png" width="180" alt="Android profile spotlight" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/NoobDigital/react-native-smart-onboarding/main/docs/screenshots/android-auto-scroll-spotlight.png" width="180" alt="Android automatic scrolling spotlight" />
</p>

## Contents

- [Why Smart Onboarding](#why-smart-onboarding)
  - [What Smart Onboarding provides](#what-smart-onboarding-provides)
  - [Detailed comparison with existing libraries](#detailed-comparison-with-existing-libraries)
  - [When another library may fit better](#when-another-library-may-fit-better)
- [Requirements and compatibility](#requirements-and-compatibility)
- [Installation](#installation)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [Screen integration](#screen-integration)
- [Targeting: four ways to find an element](#targeting-four-ways-to-find-an-element)
- [Automatic scrolling](#automatic-scrolling)
- [Waiting for asynchronously rendered targets](#waiting-for-asynchronously-rendered-targets)
- [Right-to-left (RTL) and Arabic content](#right-to-left-rtl-and-arabic-content)
- [Visual customization](#visual-customization)
- [Persistence and display limits](#persistence-and-display-limits)
- [Backend-driven tutorials](#backend-driven-tutorials)
- [CTA analytics](#cta-analytics)
- [Imperative API](#imperative-api)
- [Error reference](#error-reference)
- [Production checklist](#production-checklist)
- [Security and privacy](#security-and-privacy)
- [Accessibility](#accessibility)
- [Known limitations](#known-limitations)
- [API reference](#api-reference)
- [Troubleshooting](#troubleshooting)
- [Example application](#example-application)
- [Contributing, security reporting, and support](#contributing-security-reporting-and-support)
- [License](#license)

## Why Smart Onboarding

Product tours in React Native are commonly built on JavaScript libraries that register each highlighted element through a wrapper component, draw the overlay and tooltip in JavaScript, and leave scrolling, timing, repeat-display rules, localization, and analytics to the application. That works for a short tour, but the cost grows with the app: tour logic spreads across screens, every target needs instrumentation, tours break when content loads late, and each team re-implements persistence and RTL handling.

Smart Onboarding moves that work into one configurable, native layer. A tutorial is a small piece of plain data: it can live in your app or be delivered by your backend, and it works on any screen and against any mounted UI element without changing the screen's code.

### What Smart Onboarding provides

| Capability | What you get |
|---|---|
| **Four targeting mechanisms** | Find an element by `nativeID`, visible text, `accessibilityLabel`, or coordinates (relative rectangles and anchored regions). Combine them as an ordered list with a coordinate fallback |
| **Any screen** | Tutorials are matched by screen name, so every screen in your navigator can have its own tour, and one tutorial definition can be reused across screens |
| **Any UI element** | Anything mounted in the native view hierarchy can be targeted in place, and any region of the screen can be targeted by coordinates. No wrapper components and no per-element registration |
| **Dynamic content** | Automatic scrolling brings off-screen mounted targets into view. `waitMs` waits for views that render after an API response |
| **Backend-driven tours** | Tutorials are plain, serializable objects: copy, targets, order, styling, CTA labels, display limits, and an enable flag can all come from your configuration service. See [Backend-driven tutorials](#backend-driven-tutorials) |
| **Persistence and frequency control** | `maxDisplayCount` with a pluggable storage adapter (AsyncStorage or your own), plus `resetTutorial` and `clearTutorialStorage` |
| **RTL and Arabic** | `isRTL` provider flag with a per-step override, Arabic and other Unicode content, and localized CTA labels at provider, tutorial, or step level |
| **Analytics** | Vendor-neutral `onCTAPress` and `onComplete` callbacks (action, label, tutorial, screen, step), plus `onError`. No built-in telemetry |
| **Configurable presentation** | Immersive or card layout, rectangle, rounded rectangle, or circle spotlight, overlay color and opacity, border, glow, card color and radius, title and description typography, and per-button CTA styling and placement |
| **Reliable behavior** | A step that cannot be shown dismisses the overlay and reports through `onError`. Screen changes cancel pending work. Android hardware Back is handled |
| **Small footprint** | Native overlays (UIKit and Android Views), no third-party runtime dependencies, no permissions |

### Detailed comparison with existing libraries

The table compares Smart Onboarding with two widely used JavaScript tour libraries, based on their public documentation. "Not documented" means the capability is not described in that documentation. It does not mean the capability cannot be built in application code.

| Capability | `react-native-copilot` | `react-native-spotlight-tour` | **Smart Onboarding** |
|---|---|---|---|
| **How targets are registered** | Wrap each element in `CopilotStep`, and in `walkthroughable` for built-in components, with `name` and `order` | Wrap each element in `AttachStep` with a matching `index` | Target existing views in place. No wrappers |
| **Ways to locate a target** | The wrapped component | The wrapped component | `nativeID`, visible text, `accessibilityLabel`, relative coordinates, anchored coordinates |
| **Targeting an element you cannot or do not want to modify** | Requires wrapping it in code | Requires wrapping it in code | Text selectors and coordinates need no change to the element |
| **Where the tour is defined** | Step text and order sit on each wrapper in each screen | A steps array in one place, matched to wrappers by index | One central configuration at the app root, keyed by screen name |
| **Backend-driven tours** | Not documented. Targets are registered in code | Step content can be data, but every target must already be wrapped in shipped code | The whole definition is data: targets, copy, order, styling, CTA labels, limits, enable flag |
| **Starting a tour** | The app calls `start()` | The app calls `start()` | Starts automatically when the screen name matches |
| **Scrolling to off-screen targets** | Pass a scroll view reference to `start()` | Not documented | Automatic for mounted selector targets. No references |
| **Content that loads late** | All wrapped components must be mounted before the tour starts | Not documented | `waitMs` retries until the target mounts, with a bounded timeout |
| **Display frequency and persistence** | Not documented | Not documented | `maxDisplayCount`, storage adapter, `resetTutorial`, `clearTutorialStorage` |
| **RTL layout** | Not documented. Button labels can be localized through a `labels` prop | Not documented. Button text can be set on `TourBox` | `isRTL` with per-step override, plus localized CTA labels |
| **Analytics hooks** | Event emitter for `start`, `stop`, and `stepChange` | `start`, `next`, `previous`, and `stop` controls through the tour context | `onCTAPress` (skip, back, next, finish, with label and step), `onComplete`, `onError` |
| **Tooltip and card customization** | Custom tooltip and step-number React components, arrow and backdrop colors | Custom React content per step through `render`, Floating UI placement, motion options | Native card configured through style: shape, colors, glow, typography, per-button CTA styling, placement |
| **Rendering** | JavaScript overlay. Smooth SVG mask needs `react-native-svg`, otherwise a view overlay is used | JavaScript overlay. Requires `react-native-svg` | Native overlays. No third-party runtime dependencies |
| **Failure handling** | Not documented | Not documented | Overlay dismissed, `onError` called, no stale spotlight |
| **Platforms** | iOS and Android, including Expo | iOS, Android, and web | iOS and Android native builds. Not Expo Go |

### The same step in both approaches

A wrapper-based library ties the step to the component:

```tsx
const CopilotText = walkthroughable(Text);

<CopilotStep text="Add this product to your cart." order={2} name="addToCart">
  <CopilotText>Add to Cart</CopilotText>
</CopilotStep>
```

Smart Onboarding leaves the component alone and describes the step as data:

```ts
{
  title: 'Add to Cart',
  description: 'Add this product to your cart.',
  target: {
    mode: 'selector',
    selectors: [{ type: 'text', value: 'Add to Cart' }],
  },
}
```

### When another library may fit better

- You need **Expo Go or web** support. Smart Onboarding supports iOS and Android native builds only.
- You need **fully custom React components inside the tour card**, with tooltip arrows and floating positioning. The card here is native, with a fixed layout for title, description, buttons, and (on iOS) an image.
- The **highlighted element must stay tappable** during the tour. It is not interactive while a step is visible.
- Your targets live inside React Native `Modal` or bottom-sheet components. These are not yet validated.

See [Known limitations](#known-limitations) for the complete list.

## Requirements and compatibility

- A React Native application with native autolinking and a native build step (iOS and Android).
- Not compatible with Expo Go because the package contains native code. Use a development build or the bare workflow, and validate in your setup.
- The example application documents the React Native version and architecture it is built with; see `example/SampleApp/package.json`. No universal minimum-version matrix is certified. **Test your exact React Native version, architecture (Paper or Fabric), and OS versions before production rollout.**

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

Rebuild the native app after installing or updating the package. A Metro reload alone is not sufficient.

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
          fallback: { mode: 'relative', x: 0.05, y: 0.18, width: 0.9, height: 0.12 },
        },
        presentation: 'immersive',
        style: { shape: 'roundedRectangle', borderColor: '#67C9FF' },
      },
    ],
  },
];

const onCTAPress = (event: TutorialCTAEvent) => {
  console.log('Tutorial CTA', event.action, event.label);
};

export function OnboardingRoot({ screenName, children }: {
  screenName: string;
  children: React.ReactNode;
}) {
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

Define `tutorials` and other configuration objects outside the component (or memoize them). See [How it works](#how-it-works).

## How it works

- **Tutorial selection.** For the current `screenName`, the provider starts **one** tutorial: the first entry, in array order, whose `screen` matches, that is not `enabled: false`, has at least one step, and has not already completed in this provider's lifetime (or reached `maxDisplayCount`).
- **Native overlay.** Each step is rendered as a native overlay above the application window. While it is visible it **blocks touches to the underlying UI, including the highlighted element**.
- **Step flow.** Skip, Back, Next, and Finish are handled by the provider. `onCTAPress` fires for each interaction; `onComplete` fires when the tutorial finishes or is skipped.
- **Lifecycle.** A visible tutorial is cancelled when `screenName` changes, when the provider unmounts, or when any of these inputs change identity: `tutorials`, `defaultCTAStyles`, `storage`, or `isRTL`. **Passing a new object or array on every render restarts the tutorial.** Hoist or memoize these values.
- **Failures.** If a step cannot be displayed (for example its target never mounts), the overlay is dismissed, `onError` receives the error, and `onComplete` is not called. A failed tutorial is not marked complete and may start again the next time its screen is shown.
- **Position is resolved when a step is shown.** If layout changes while a spotlight is visible (rotation, keyboard), it is not re-measured until the next step.

## Screen integration

The provider receives the current screen name. It does not inspect React Navigation state itself. Keep route tracking at the root:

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

Native-stack navigation can update JavaScript state before the destination native view is laid out. If a selector reports `TARGET_NOT_FOUND` during a transition, coordinate startup with screen readiness or opt into target waiting with [`waitMs`](#waiting-for-asynchronously-rendered-targets). `onStateChange` alone does not guarantee layout completion.

## Targeting: four ways to find an element

All targets are configured through `TutorialStep.target`. None requires an onboarding wrapper.

| Mechanism | Configuration | Best use | Consideration |
|---|---|---|---|
| **`nativeID`** | `mode: 'selector'`, `type: 'nativeId'` | Stable native identifiers | The view must be mounted; Paper and Fabric resolution differ |
| **Visible text** | `mode: 'selector'`, `type: 'text'` | Existing labels | Changes with localization and content updates |
| **`accessibilityLabel`** | `mode: 'selector'`, `type: 'accessibilityLabel'` | Accessible controls | Requires matching native accessibility metadata |
| **Coordinates** | `mode: 'relative'` or `mode: 'anchor'` | Predictable regions or fallbacks | Geometry varies by device, layout, and safe area |

### 1. Target by `nativeID`

```tsx
<TouchableOpacity nativeID="account-settings" collapsable={false} onPress={openSettings}>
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

Prefer stable, unique identifiers. On Android, add `collapsable={false}` to views that exist only to carry a `nativeID`, so React Native does not flatten them out of the native hierarchy. Do not treat `nativeID` and `testID` as interchangeable.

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

The configured value must match the rendered text exactly. Text changes with localization, so prefer `nativeID` in localized apps. Test duplicate labels.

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

Accessibility metadata should primarily serve assistive technologies. Do not change it solely for onboarding.

### 4. Target by coordinates

Relative coordinates are fractions of the selected coordinate space (`safeArea` or `window`), not fixed pixels:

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

Coordinates are **not guaranteed to identify the same element on every device**. Validate safe-area insets, orientation, font scaling, and responsive layouts. Coordinates are always physical: they are not mirrored for RTL.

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

Selectors are tried in order, then `fallback`. Temporarily remove `fallback` when debugging, because a successful coordinate fallback can hide a failed selector. A selector target must be mounted, visible in the native hierarchy, and have measurable bounds when resolved. **Do not configure a `fallback` on an API-dependent target that must wait for its real view.**

## Automatic scrolling

When a mounted selector target is outside the visible viewport, the SDK attempts to scroll it into view before showing the spotlight. No extra wrapper, scroll ref, or JavaScript configuration is required.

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

**Behavior and limits**

- Already-visible targets are highlighted without an intentional scroll.
- Mounted off-screen targets can be scrolled into view in supported native scroll containers, including React Native `ScrollView` and mounted `FlatList` content.
- Scrolling is bounded by the container's content and insets. A target at the very end of a list may need bottom padding for comfortable spotlight spacing.
- **Unmounted virtualized `FlatList` items cannot be discovered** by native selector traversal. Index-based scrolling is not provided.
- Nested or custom scrollers, clipping, and timing should be validated in your app. If a target cannot be made fully visible, the step fails with `TARGET_NOT_VISIBLE`.
- Automatic scrolling applies to selector targets only, not coordinate regions.
- Scroll position is not restored after the tutorial ends.

## Waiting for asynchronously rendered targets

A selector target may not exist yet when its step begins, for example a button rendered after a product-details API response. Set `waitMs` on that step's selector target to retry until it mounts.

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

Put `nativeID="add-to-cart-button"` on the **loaded control**, not on a skeleton or placeholder. No API, Redux, or loading-state integration is needed; the SDK inspects the mounted native hierarchy.

| `waitMs` | Behavior |
|---|---|
| Omitted | `0`: the step fails immediately if the target is missing |
| `0` | Retries disabled |
| `5000` | Retry for up to about 5 seconds |
| `8000` | Allow a slower API or UI render, up to about 8 seconds |

- Only selector targets support `waitMs`. Coordinate targets do not wait.
- Only `TARGET_NOT_FOUND` is retried, at roughly 250 ms intervals. `TARGET_NOT_VISIBLE` and other errors fail immediately.
- When advancing to a missing target, the previous spotlight is hidden after the first failed lookup. The new spotlight appears once the target mounts.
- While waiting, no overlay is visible and Android hardware Back is passed through to your app.
- If the target does not appear before the timeout, the tutorial ends and `onError` receives the failure. Steps are not skipped automatically.
- Pending retries are cancelled when the provider effect is cleaned up, for example on a screen change.
- Positive wait durations are capped at 60,000 ms. The deadline limits retries; an individual native lookup can take additional time.
- **Do not set `fallback` on a target that should wait.** A coordinate fallback can resolve immediately and prevent retries.
- Waiting does not make an unmounted virtualized item discoverable unless your app renders it.

## Right-to-left (RTL) and Arabic content

Arabic and other Unicode text is supported in titles, descriptions, and CTA labels. **The SDK does not translate content or detect language.** Your app supplies localized strings and opts into RTL presentation explicitly.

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

`isRTL` is optional and defaults to `false` (LTR). If your app manages direction separately from `I18nManager`, pass your own boolean. The flag affects the tutorial presentation only, not your application's layout direction.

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

Built-in fallback labels are English (`Skip`, `Back`, `Next`, `Done`). Localize labels in `defaultCTAStyles`, tutorial `ctaStyles`, or step `ctaStyles`. More specific levels override shared defaults.

### Override direction for one step

```ts
const step: TutorialStep = {
  title: 'English-only walkthrough',
  description: 'This step uses LTR inside an RTL tour.',
  isRTL: false,
  target: { mode: 'anchor', horizontal: 'right', vertical: 'top', width: 48, height: 48 },
};
```

`step.isRTL` takes precedence over the provider's `isRTL`.

### What RTL changes and what it does not

- RTL changes title and description alignment and the CTA row direction on both platforms. Mixed-language text follows platform bidirectional rules.
- **Spotlight coordinates and card placement stay physical.** `left` is always screen-left and `right` is always screen-right. Anchor positions and `actionPosition.horizontal` are not mirrored automatically, so choose them per direction yourself.
- Selector targeting resolves real native views. For text selectors, the value must match the rendered localized text exactly. Prefer `nativeID` on localized screens.
- RTL does not change scrolling, retry timing, storage, or callback behavior.
- On Android, the host app's manifest must enable RTL (`android:supportsRtl="true"`) for the tutorial's RTL layout to apply. The SDK does not modify your manifest.
- Changing `isRTL` while a provider is mounted restarts the tutorial effect. Avoid changing it mid-tour.
- Validate on real Arabic-locale devices for both platforms, not only with `isRTL={true}` on an English-locale device. Test `actionPosition.horizontal` at `left`, `center`, and `right`, mixed English and Arabic text, and CTA navigation.

## Visual customization

Supported shapes: `rectangle`, `roundedRectangle`, `circle`. Presentation modes: `card` and `immersive`.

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

For predictable results on both platforms, set `titleColor`, `descriptionColor`, and (for `card` presentation) `cardColor` explicitly rather than relying on defaults.

### Card position

`actionPosition.placement` accepts `auto`, `top`, or `bottom` (auto picks the side with more room). `actionPosition.horizontal` accepts `left`, `center`, or `right`. The card is clamped inside the safe area.

### CTA themes

CTA themes can be set globally (`defaultCTAStyles`), per tutorial (`ctaStyles`), or per step (`ctaStyles`). Button keys (`skip`, `back`, `next`, `finish`) override shared `default` fields, and more specific levels override broader ones. Native button labels are limited to 50 characters.

### Supported style properties

The native renderers currently apply the properties below. Properties that exist in the TypeScript types but are not listed here are accepted and currently ignored, for example `style.glowIntensity`, `style.accentColor`, `ctaStyles` `fontWeight` and padding fields, `actions.*`, `contentPosition`, and `illustration`. Use `ctaStyles` labels, not `actions`, to change button text.

| Property | iOS | Android |
|---|---|---|
| `style.shape`, `cornerRadius` | Yes | Yes |
| `style.overlayColor`, `overlayOpacity` | Yes | Yes |
| `style.borderColor`, `borderWidth` | Yes | Yes |
| `style.glowEnabled`, `glowColor`, `glowRadius` | Yes | Yes |
| `style.titleColor`, `descriptionColor`, `titleFontSize`, `descriptionFontSize` | Yes | Yes |
| `style.cardColor`, `cardCornerRadius` | Yes | Yes |
| `style.animationDurationMs` (spotlight transition) | Yes | No (no animation) |
| `ctaStyles` `label`, `backgroundColor`, `textColor`, `fontSize` | Yes | Yes |
| `ctaStyles` `borderRadius`, `borderWidth`, `borderColor`, `visible` | Yes | Yes |
| Step `image` (HTTPS URL, image content, up to 2 MB, height 24 to 180) | Yes | No |

Default button colors and typography differ slightly between platforms. Verify your design on both.

## Persistence and display limits

Without a storage adapter, display counts and completion state live in memory for the provider's lifetime. Supply a `storage` adapter to persist display counts across launches:

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';

<SmartOnboardingProvider screenName={screenName} tutorials={tutorials} storage={AsyncStorage}>
  {children}
</SmartOnboardingProvider>
```

Install and configure AsyncStorage in your app if you use it. The `OnboardingStorage` interface accepts any implementation exposing `getItem`, `setItem`, and `removeItem` (for example MMKV through a thin adapter).

### Show a tutorial a limited number of times

```ts
const tutorial = {
  id: 'feature-tour',
  screen: 'HomeScreen',
  maxDisplayCount: 3,
  steps: [/* your steps */],
};
```

- A positive `maxDisplayCount` limits presentations. `0` or omitted means unlimited.
- The count increments when the tutorial is **first shown**, not when it is completed. A user who skips on step one still uses a display.
- **To show a tutorial once per user across launches, set `maxDisplayCount: 1` and provide `storage`.** A tutorial without `maxDisplayCount` is tracked only in memory, so it can appear again after the app restarts.
- Persisted counts are not scoped per user. If your app supports account switching, call `clearTutorialStorage()` on logout, or include the user identity in the tutorial `id`.
- With storage, the SDK writes only these keys: `@noobdigital/smart-onboarding/display-count/<tutorialId>` and an index key `@noobdigital/smart-onboarding/tutorial-ids`.
- This is a display counter, not a general per-step progress or completion database.

### Reset a tutorial

```tsx
import { resetTutorial } from '@noobdigital/react-native-smart-onboarding';

await resetTutorial('home-tour');
```

`resetTutorial(tutorialId)` clears that tutorial's in-memory state and stored count (when storage is configured), then re-evaluates the active screen.

### Clear onboarding storage

```tsx
import { clearTutorialStorage } from '@noobdigital/react-native-smart-onboarding';

await clearTutorialStorage();
```

`clearTutorialStorage()` removes only the onboarding-owned keys and resets in-memory state. It does not touch unrelated application storage. Both helpers require a mounted `SmartOnboardingProvider` and throw otherwise, so wrap calls in `try/catch`.

## Backend-driven tutorials

A `Tutorial` is plain, serializable data, so the complete tour can be delivered by your configuration service and changed without an app release: titles and descriptions (in any language), targets, step order, styling, CTA labels, `maxDisplayCount`, and the `enabled` flag per tutorial.

```json
{
  "id": "product-details-tour",
  "screen": "ProductDetailsScreen",
  "enabled": true,
  "maxDisplayCount": 1,
  "steps": [
    {
      "title": "Add to Cart",
      "description": "Add this product to your cart.",
      "target": {
        "mode": "selector",
        "selectors": [{ "type": "nativeId", "value": "add-to-cart-button" }],
        "padding": 10,
        "waitMs": 8000
      },
      "presentation": "immersive",
      "style": { "shape": "roundedRectangle", "borderColor": "#67C9FF" },
      "ctaStyles": { "finish": { "label": "Got it" } }
    }
  ]
}
```

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { SmartOnboardingProvider, type Tutorial } from '@noobdigital/react-native-smart-onboarding';

// Your own schema validation (see Security and privacy).
declare function validateTutorials(input: unknown): Tutorial[];

export function OnboardingRoot({ screenName, children }: {
  screenName: string;
  children: React.ReactNode;
}) {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);

  useEffect(() => {
    let active = true;
    fetch('https://api.example.com/onboarding')
      .then((response) => response.json())
      .then((json) => active && setTutorials(validateTutorials(json)))
      .catch((error) => console.warn('Onboarding configuration', error));
    return () => { active = false; };
  }, []);

  return (
    <SmartOnboardingProvider screenName={screenName} tutorials={tutorials} storage={AsyncStorage}>
      {children}
    </SmartOnboardingProvider>
  );
}
```

- Keep the `tutorials` array in state (or memoized) so its identity stays stable between renders. A new array on every render restarts the tutorial.
- Text selectors and coordinates can be changed entirely from the backend. `nativeID` and `accessibilityLabel` selectors need those attributes to exist in the shipped app, so agree on stable identifiers for the elements you expect to target.
- Treat remote configuration as untrusted input. Validate it before use, as described in [Security and privacy](#security-and-privacy).

## CTA analytics

```tsx
<SmartOnboardingProvider
  screenName={screenName}
  tutorials={tutorials}
  onCTAPress={(event) => {
    // `analytics` is supplied by your application, not by the SDK.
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

- `onCTAPress` reports `skip`, `back`, `next`, or `finish`, with label, tutorial ID, screen, and step. `onComplete` reports completion or skipping.
- On Android, hardware Back dismisses an active tutorial without navigating the underlying screen. During `waitMs` waits, when no spotlight is visible, Back passes through to your app.
- Callback errors are caught so analytics failures cannot interrupt a tutorial. Keep analytics non-blocking.
- A tutorial that fails to display calls `onError`, not `onComplete`.

## Imperative API

`showStep(step)` and `hideTutorial()` render or dismiss a single native step directly. They are intended for advanced or diagnostic use. **`showStep` does not manage step flow:** Skip, Back, and Next taps are handled only by the provider's active tutorial, so a step shown this way must be dismissed with `hideTutorial()`. For user-facing flows, prefer provider-managed tutorials.

## Error reference

Errors reach `onError`. The native module uses these codes:

| Code | Meaning | Retried by `waitMs` |
|---|---|---|
| `TARGET_NOT_FOUND` | No selector matched and no usable fallback resolved | Yes |
| `TARGET_NOT_VISIBLE` | A selector matched, but the target could not be made fully visible | No |
| `CANCELLED` | The request was superseded by a newer one. Handled internally and not reported | No |
| `NO_WINDOW` | iOS: no active application window | No |
| `SHOW_FAILED` | Android wrapper code. The specific reason, such as `TARGET_NOT_FOUND`, is in the error message | By message |

On Android, check the message text as well as the code when classifying failures.

## Production checklist

1. Hoist or memoize `tutorials`, `defaultCTAStyles`, and `storage`. New identities restart the tutorial.
2. For once-per-user behavior, provide `storage` and set `maxDisplayCount: 1`.
3. Prefer `nativeID` selectors (with `collapsable={false}` on Android). Avoid text selectors in localized apps.
4. Use `waitMs` only for asynchronously rendered targets, and never combine it with a `fallback`.
5. Wire `onError` to your logging or crash reporting. A failed step ends the tutorial.
6. Validate remotely delivered tutorial configuration before passing it to the provider (see [Security and privacy](#security-and-privacy)).
7. Gate rollouts with the tutorial `enabled` flag or your remote-config system.
8. Rebuild native code after installing or updating the package.
9. Test on both platforms across small and large screens, font scaling, dark mode, orientation, an RTL locale (if you ship one), and slow-network conditions for API-dependent targets.
10. Review [Known limitations](#known-limitations) against your screens, especially modals and bottom sheets.

## Security and privacy

- **No telemetry and no data collection.** The SDK sends no analytics. Events go only to callbacks you provide.
- **No permissions** are required.
- **Network:** the only network access is iOS loading of a step's `image`, which must be an `https` URL, return an image content type, and be no larger than 2 MB.
- **Storage:** only when you supply an adapter, and only the display-count keys listed above. The SDK stores no personal data.
- **Treat backend-delivered tutorials as untrusted input.** Validate the schema, limit string lengths, restrict image hosts to an allowlist you control, and do not place secrets or personal data in titles, descriptions, selectors, or labels.
- Selector values are matched against your app's own view hierarchy. They do not execute code.
- To report a vulnerability, follow [SECURITY.md](https://github.com/NoobDigital/react-native-smart-onboarding/blob/main/SECURITY.md).

## Accessibility

- When a step appears, its title is announced to the screen reader, and CTA buttons expose their labels.
- The overlay does not currently trap screen-reader focus, so content behind it may remain reachable by assistive technology.
- iOS text uses fixed point sizes and does not scale with Dynamic Type. Android text sizes follow the system font scale.
- Provide localized, concise copy. Test with VoiceOver and TalkBack if accessibility compliance is a requirement.

## Known limitations

- One tutorial runs per screen at a time (the first matching one); there is no queueing of multiple tutorials.
- The highlighted element is not interactive while a step is visible.
- Targets inside React Native `Modal`, bottom sheets, and stacked or duplicated screens (the same selector present on more than one mounted screen) are not validated. Test them before relying on them.
- A step whose target never mounts ends the tutorial. There is no automatic skip-to-next-step option.
- Unmounted virtualized list items cannot be targeted, and scroll position is not restored afterward.
- The spotlight is not re-measured if layout changes while it is visible.
- Android does not animate spotlight transitions and does not render step images.
- Display counts are not scoped per user, and there is no persisted per-step progress.
- RTL does not mirror coordinates or card placement.

## API reference

| Export | Purpose |
|---|---|
| `SmartOnboardingProvider` | Root-level tutorial orchestration based on `screenName` |
| `showStep(step)` | Imperatively display one step; returns `Promise<boolean>`. See [Imperative API](#imperative-api) |
| `hideTutorial()` | Hide the native overlay; returns `Promise<boolean>` |
| `resetTutorial(tutorialId)` | Reset one tutorial's count and in-memory state |
| `clearTutorialStorage()` | Clear onboarding-owned stored counts and in-memory state |
| `Tutorial` / `TutorialStep` | Typed tutorial and step configuration; `TutorialStep.isRTL?: boolean` |
| `TutorialTarget` / `TargetRect` | Selector and geometry targets; selector targets accept `waitMs` |
| `SpotlightStyle` | Spotlight appearance (see [supported properties](#supported-style-properties)) |
| `CTAStyle` / `CTATheme` | CTA customization and localized labels |
| `TutorialCTAEvent` | CTA analytics payload |
| `OnboardingStorage` | Optional storage adapter interface |

### Tutorial properties

| Property | Type | Notes |
|---|---|---|
| `id` | `string` | Unique. Used for completion and stored counts |
| `screen` | `string` | Must equal the provider's `screenName` |
| `steps` | `TutorialStep[]` | At least one step |
| `enabled` | `boolean?` | `false` disables the tutorial |
| `maxDisplayCount` | `number?` | Positive limit on presentations; `0` or omitted is unlimited |
| `ctaStyles` | `CTATheme?` | Tutorial-level CTA overrides |

### Provider props

| Prop | Type | Notes |
|---|---|---|
| `screenName` | `string` | Must match a tutorial's `screen` |
| `tutorials` | `Tutorial[]` | Hoist or memoize; a new identity restarts the tutorial |
| `children` | `React.ReactNode` | Application content and navigation |
| `isRTL` | `boolean?` | RTL tutorial presentation; defaults to `false`; overridable by `step.isRTL` |
| `defaultCTAStyles` | `CTATheme?` | Global CTA style defaults; hoist or memoize |
| `storage` | `OnboardingStorage?` | Optional persistence for display counts |
| `onCTAPress` | `(event: TutorialCTAEvent) => void` | Called on CTA interactions |
| `onComplete` | `(id: string, skipped: boolean) => void` | Called on completion or skip |
| `onError` | `(error: unknown) => void` | Called on failures |

## Troubleshooting

**`TARGET_NOT_FOUND`:** check the route, selector value and case, that the view is mounted, accessibility exposure, and layout readiness. On Android add `collapsable={false}` to `nativeID`-only views. Remove coordinate fallback temporarily to isolate selector failures. For delayed API content, set `waitMs`.

**Waiting does not happen:** confirm `waitMs` is positive, the selector has no coordinate `fallback`, and the target mounts only when the real content is ready.

**Waiting times out:** confirm the API content renders with the expected selector value before the timeout. The tutorial stops and reports an error rather than skipping the step.

**`TARGET_NOT_VISIBLE`:** confirm the target is mounted, inside a supported scroll container, and that enough scroll range exists. For the last item, check bottom padding and safe-area insets. `waitMs` does not retry this error.

**Spotlight clipped near the bottom:** make sure the container can scroll far enough to expose the target plus spotlight padding. Add bottom content padding when the target is the last item.

**Tutorial restarts unexpectedly or flickers:** one of `tutorials`, `defaultCTAStyles`, `storage`, or `isRTL` is changing identity between renders. Hoist or memoize them.

**Tutorial does not replay:** check `maxDisplayCount`, the stored count, and the provider's in-memory completion state. Use `resetTutorial(id)` to reset a specific tutorial.

**Tutorial shows again after every app launch:** persistence requires a `storage` adapter and a positive `maxDisplayCount`.

**Text selector fails:** verify the exact rendered text and locale, and check for duplicate labels. Translated tutorial copy does not translate the target view's own text.

**RTL not applied:** pass `isRTL={true}` or `isRTL={I18nManager.isRTL}`. The default is `false`, and Arabic strings alone do not change layout direction. On Android confirm `android:supportsRtl="true"`.

**Arabic CTA labels still show English:** configure translated `skip`, `back`, `next`, and `finish` labels. Step-level `ctaStyles` override tutorial and provider defaults.

**Card appears at the wrong edge in RTL:** `actionPosition.horizontal` is physical and not mirrored. Choose `left`, `center`, or `right` per direction, rebuild native code, and test on an Arabic-locale device.

**Coordinates highlight the wrong region:** check the coordinate space, device size, safe-area insets, orientation, and responsive layout. Coordinates are not mirrored for RTL.

**Style property has no effect:** see [supported style properties](#supported-style-properties). Some properties in the types are not applied by the native renderers, and some differ by platform.

**Tour appears only after Restart:** native-stack transitions can finish after `screenName` changes. Coordinate startup with screen readiness; `waitMs` helps with short mount delays.

**TypeScript reports a missing property such as `mode`, `waitMs`, or `isRTL`:** rebuild, repack, and reinstall the package, then verify the installed type declarations include the property.

**Native module missing:** check autolinking and CocoaPods/Gradle setup, then rebuild the app.

**Repeated analytics events:** check for duplicate host listeners or provider remounts.

## Example application

See `example/SampleApp` for Home and Profile navigation, text, `nativeID`, and accessibility-label targets, circular spotlights, automatic scrolling to an off-screen target, CTA callbacks, tutorial restart, storage clearing, and RTL with Arabic strings (pass `isRTL={true}` and keep selector values matching the real screen UI).

```bash
cd example/SampleApp
# Install dependencies with the repository's package manager.
# iOS: cd ios && pod install && cd ..
yarn ios
# or
yarn android
```

## Contributing, security reporting, and support

- Contributions: see [CONTRIBUTING.md](https://github.com/NoobDigital/react-native-smart-onboarding/blob/main/CONTRIBUTING.md).
- Release notes and version history: see [CHANGELOG.md](https://github.com/NoobDigital/react-native-smart-onboarding/blob/main/CHANGELOG.md).
- Security issues: see [SECURITY.md](https://github.com/NoobDigital/react-native-smart-onboarding/blob/main/SECURITY.md).
- Bug reports: open a GitHub issue and include your React Native version, architecture (Paper or Fabric), OS and device, selector configuration, RTL setting, and sanitized logs.

If the project helps you, you can [support Noob Digital's open-source work](https://buymeacoffee.com/maheshvirus).

## License

See [LICENSE](https://github.com/NoobDigital/react-native-smart-onboarding/blob/main/LICENSE) for the repository's license terms.
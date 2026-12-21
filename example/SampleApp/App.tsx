import React, { useCallback, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import {
  resetTutorial,
  SmartOnboardingProvider,
  type CTATheme,
  type Tutorial,
  type TutorialCTAEvent,
} from '@noobdigital/react-native-smart-onboarding';
import RootNavigator, { type RootStackParamList } from './src/navigation/RootNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';
const navigationRef = createNavigationContainerRef<RootStackParamList>();
const isRTL = false; // Set to true to test Arabic localization and RTL layout
const CTA_DEFAULTS: CTATheme = {
  default: { fontSize: 15, fontWeight: '600', borderRadius: 12 },
  skip: { label: 'Skip', textColor: '#D1D5DB', backgroundColor: '#00000000' },
  back: { label: 'Back', textColor: '#67C9FF', backgroundColor: '#00000000' },
  next: { label: 'Continue', backgroundColor: '#67C9FF', textColor: '#111827' },
  finish: { label: 'Got it', backgroundColor: '#10B981', textColor: '#FFFFFF' },
};
const CTA_ARABIC: CTATheme = {
  default: {
    fontSize: 15,
    fontWeight: '600',
    borderRadius: 12,
  },
  skip: {
    label: 'تخطي',
    textColor: '#D1D5DB',
    backgroundColor: '#00000000',
  },
  back: {
    label: 'السابق',
    textColor: '#67C9FF',
    backgroundColor: '#00000000',
  },
  next: {
    label: 'التالي',
    backgroundColor: '#67C9FF',
    textColor: '#111827',
  },
  finish: {
    label: 'تم',
    backgroundColor: '#10B981',
    textColor: '#FFFFFF',
  },
};
// Stable reference: in production, these may be loaded from your CMS.
const TUTORIALS: Tutorial[] = [
  {
    id: 'home-premium-tour',
    screen: 'HomeScreen',
    maxDisplayCount: 3,
    enabled: true,
    steps: [
      {
        presentation: 'immersive',
        title: 'Welcome to Noob Digital',
        description: 'Discover your workspace with a premium native walkthrough.',
        target: {
          mode: 'selector',
          selectors: [{ type: 'text', value: 'Welcome to Noob Digital' }],
          padding: 10,
          fallback: { mode: 'relative', x: 0.06, y: 0.18, width: 0.88, height: 0.12 },
        },
        style: {
          shape: 'roundedRectangle', overlayOpacity: 0.8,
          borderColor: '#67C9FF', glowEnabled: true, glowColor: '#67C9FF',
          glowRadius: 20, titleColor: '#67C9FF', descriptionColor: '#FFFFFF',
          titleFontSize: 22, descriptionFontSize: 15,
        },
        actionPosition: { placement: 'auto', horizontal: 'right', width: 180, height: 52, gap: 24 },
        ctaStyles: { next: { label: 'Explore', backgroundColor: '#67C9FF', textColor: '#111827' } },
      },
      {
        presentation: 'card',
        title: 'Explore Features',
        description: 'Text selectors work without changing existing screen components.',
        target: {
          mode: 'selector',
          selectors: [{ type: 'text', value: 'Smart Onboarding' }],
          padding: 10,
          fallback: { mode: 'relative', x: 0.05, y: 0.38, width: 0.9, height: 0.09 },
        },
        style: {
          shape: 'roundedRectangle', borderColor: '#10B981', cornerRadius: 16,
          cardColor: '#FFFFFF', titleColor: '#111827', descriptionColor: '#475569',
        },
      },
      {
        presentation: 'immersive',
        title: 'Circular Spotlight',
        description: 'A circular spotlight on the existing feature icon.',
        target: {
          mode: 'selector',
          selectors: [{ type: 'nativeId', value: 'home-feature-icon' }],
          padding: 4,
          // Deliberately no fallback: a failed nativeID lookup is visible during testing.
        },
        style: {
          shape: 'circle',
          overlayOpacity: 0.8,
          borderColor: '#F59E0B',
          glowEnabled: true,
          glowColor: '#F59E0B',
          glowRadius: 18,
          titleColor: '#FCD34D',
          descriptionColor: '#FFFFFF',
        },
        ctaStyles: {
          next: {
            label: 'Continue',
            backgroundColor: '#F59E0B',
            textColor: '#111827',
          },
        },
      },
      {
        presentation: 'immersive',
        title: 'Automatic Scrolling',
        description:
          'Smart Onboarding automatically scrolls to off-screen elements before highlighting them.',

        target: {
          mode: 'selector',
          selectors: [
            {
              type: 'nativeId',
              value: 'home-offscreen-cta',
            },
          ],
          padding: 10,
        },

        style: {
          shape: 'roundedRectangle',
          overlayOpacity: 0.8,
          borderColor: '#A78BFA',
          glowEnabled: true,
          glowColor: '#A78BFA',
          glowRadius: 18,
          titleColor: '#C4B5FD',
          descriptionColor: '#FFFFFF',
        },

        ctaStyles: {
          finish: {
            label: 'Done',
            backgroundColor: '#A78BFA',
            textColor: '#111827',
          },
        },
      },
    ],
  },
  {
    id: 'profile-premium-tour',
    screen: 'ProfileScreen',
    maxDisplayCount: 2,
    enabled: true,
    steps: [
      {
        presentation: 'immersive',
        title: 'Your Profile',
        description: 'This spotlight resolves an existing accessibility label.',
        target: {
          mode: 'selector',
          selectors: [{ type: 'accessibilityLabel', value: 'Account settings card' }],
          padding: 10,
          // Deliberately no fallback for selector verification.
        },
        style: {
          shape: 'roundedRectangle', borderColor: '#EC4899',
          glowEnabled: true, glowColor: '#EC4899', glowRadius: 18,
          titleColor: '#F9A8D4', descriptionColor: '#FFFFFF',
        },
        actionPosition: { placement: 'auto', horizontal: 'right', width: 180, height: 52, gap: 24 },
        ctaStyles: {
          skip: { visible: false },
          finish: { label: 'All set', backgroundColor: '#EC4899', textColor: '#FFFFFF' },
        },
      },
    ],
  },
];

export default function App() {
  const [screenName, setScreenName] = useState<string>('');
  const activeTutorials: Tutorial[] = isRTL
    ? TUTORIALS.map(tutorial => ({
      ...tutorial,
      steps: tutorial.steps.map(step => ({
        ...step,
        title: 'مرحباً بك في نوب ديجيتال',
        description:
          'اكتشف ميزات التطبيق من خلال دليل تفاعلي سهل الاستخدام.',
        ctaStyles: {
          ...step.ctaStyles,
          skip: {
            ...step.ctaStyles?.skip,
            label: 'تخطي',
          },
          back: {
            ...step.ctaStyles?.back,
            label: 'السابق',
          },
          next: {
            ...step.ctaStyles?.next,
            label: 'التالي',
          },
          finish: {
            ...step.ctaStyles?.finish,
            label: 'تم',
          },
        },
      })),
    }))
    : TUTORIALS;

  const syncRoute = useCallback(() => {
    if (navigationRef.isReady()) {
      setTimeout(() => {

        setScreenName(navigationRef.getCurrentRoute()?.name ?? '');

      }, 100); // Delay to ensure the route is fully updated before reading it.
    }
  }, []);

  const restartTutorial = useCallback(async () => {
    const currentScreen = navigationRef.getCurrentRoute()?.name;

    const tutorialId =
      currentScreen === 'HomeScreen'
        ? 'home-premium-tour'
        : currentScreen === 'ProfileScreen'
          ? 'profile-premium-tour'
          : null;

    if (!tutorialId) {
      return;
    }

    try {
      await resetTutorial(tutorialId);
    } catch (error) {
      console.warn('[SmartOnboarding] Reset failed', error);
    }
  }, []);

  const handleTutorialComplete = useCallback((id: string, skipped: boolean): void => {
    console.log('[SmartOnboarding] Completed', id, skipped);
  }, []);


  const handleTutorialError = useCallback((error: unknown): void => {
    console.warn('[SmartOnboarding]', error);
  }, []);
  const handleCTAPress = useCallback((event: TutorialCTAEvent): void => {
    console.log('[SmartOnboarding] CTA', event);
  }, []);

  return (
    <SmartOnboardingProvider
      screenName={screenName}
      tutorials={activeTutorials}
      storage={AsyncStorage}
      defaultCTAStyles={isRTL ? CTA_ARABIC : CTA_DEFAULTS}
      onCTAPress={handleCTAPress}
      onComplete={handleTutorialComplete}
      onError={handleTutorialError}
      isRTL={isRTL}
    >
      <NavigationContainer ref={navigationRef} onReady={syncRoute} onStateChange={syncRoute}>
        <RootNavigator restartTutorial={restartTutorial} />
      </NavigationContainer>
    </SmartOnboardingProvider>
  );
}

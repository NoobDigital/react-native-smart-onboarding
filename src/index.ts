import React, { useEffect, useRef } from "react";
import { NativeEventEmitter, NativeModules } from "react-native";
const native = NativeModules.SmartOnboarding;
export type TargetRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export type TutorialTarget =
  | (TargetRect & {
      mode?: "relative";
      coordinateSpace?: "safeArea" | "window";
    })
  | {
      mode: "anchor";
      horizontal: "left" | "center" | "right";
      vertical: "top" | "center" | "bottom";
      width: number;
      height: number;
      offsetX?: number;
      offsetY?: number;
      coordinateSpace?: "safeArea" | "window";
    }
  | {
      mode: "selector";
      selectors: Array<{
        type: "accessibilityLabel" | "nativeId" | "text";
        value: string;
      }>;
      padding?: number;
      fallback?: TutorialTarget;
    };
export interface SpotlightStyle {
  coordinateSpace?: "safeArea" | "window";
  shape?: "rectangle" | "roundedRectangle" | "circle";
  overlayOpacity?: number;
  overlayColor?: string;
  borderColor?: string;
  borderWidth?: number;
  cornerRadius?: number;
  cardColor?: string;
  cardCornerRadius?: number;
  textColor?: string;
  accentColor?: string;
  titleFontSize?: number;
  titleFontWeight?: "400" | "500" | "600" | "700" | "800";
  titleColor?: string;
  descriptionFontSize?: number;
  descriptionFontWeight?: "400" | "500" | "600" | "700";
  descriptionColor?: string;
  buttonBackgroundColor?: string;
  buttonTextColor?: string;
  buttonFontSize?: number;
  buttonCornerRadius?: number;
  animationDurationMs?: number;
  glowEnabled?: boolean;
  glowColor?: string;
  glowRadius?: number;
  glowIntensity?: number;
}
export interface CTAStyle {
  backgroundColor?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: "400" | "500" | "600" | "700" | "800";
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  horizontalPadding?: number;
  verticalPadding?: number;
  visible?: boolean;
  label?: string;
}
export interface CTATheme {
  /** Applies to every CTA, overridden by skip/back/next/finish. */
  default?: CTAStyle;
  skip?: CTAStyle;
  back?: CTAStyle;
  next?: CTAStyle;
  finish?: CTAStyle;
}
export interface TutorialStep {
  title: string;
  description: string;
  target: TutorialTarget;
  style?: SpotlightStyle;
  presentation?: "card" | "immersive";
  contentPosition?: {
    horizontal?: "left" | "right";
    vertical?: "top" | "bottom";
    offsetX?: number;
    offsetY?: number;
  };
  actionPosition?: {
    placement?: "auto" | "top" | "bottom";
    horizontal?: "left" | "center" | "right";
    width?: number;
    height?: number;
    gap?: number;
    offsetX?: number;
  };
  illustration?: { uri: string; width?: number; height?: number };
  image?: { uri: string; width?: number; height?: number };
  actions?: {
    skipLabel?: string;
    backLabel?: string;
    nextLabel?: string;
    finishLabel?: string;
    hideSkip?: boolean;
  };
  ctaStyles?: CTATheme;
}
export interface Tutorial {
  id: string;
  screen: string;
  enabled?: boolean;
  steps: TutorialStep[];
  ctaStyles?: CTATheme;
}
export type TutorialCTAAction = "skip" | "back" | "next" | "finish";
export interface TutorialCTAEvent {
  tutorialId: string;
  screenName: string;
  stepIndex: number; // zero-based index of the step that was tapped
  stepNumber: number; // one-based step number
  totalSteps: number;
  stepTitle: string;
  action: TutorialCTAAction;
  label: string; // exact configured CTA label
}
export interface ProviderProps {
  screenName: string;
  tutorials: Tutorial[];
  children: React.ReactNode;
  defaultCTAStyles?: CTATheme;
  onComplete?: (id: string, skipped: boolean) => void;
  onCTAPress?: (event: TutorialCTAEvent) => void;
  onError?: (error: unknown) => void;
}
const mergeCTA = (...layers: (CTATheme | undefined)[]): CTATheme => {
  const result: CTATheme = {};

  for (const key of ["skip", "back", "next", "finish"] as const) {
    const merged: CTAStyle = {};

    for (const layer of layers) {
      if (!layer) continue;

      Object.assign(merged, layer.default ?? {}, layer[key] ?? {});
    }

    result[key] = merged;
  }

  return result;
};
export const showStep = (step: TutorialStep) =>
  native.show(step) as Promise<boolean>;
export const hideTutorial = () => native.hide() as Promise<boolean>;
export function SmartOnboardingProvider({
  screenName,
  tutorials,
  children,
  onComplete,
  onCTAPress,
  onError,
  defaultCTAStyles,
}: ProviderProps) {
  const done = useRef(new Set<string>());
  const callback = useRef(onComplete);
  callback.current = onComplete;
  const ctaCallback = useRef(onCTAPress);
  ctaCallback.current = onCTAPress;
  const errorCallback = useRef(onError);
  errorCallback.current = onError;
  useEffect(() => {
    let mounted = true;
    let busy = false;
    const tutorial = tutorials.find(
      (t) =>
        t.screen === screenName &&
        t.enabled !== false &&
        t.steps.length > 0 &&
        !done.current.has(t.id),
    );
    let index = 0;
    let finished = false;
    const render = async () => {
      if (!tutorial || !mounted || finished) return;
      const step = tutorial.steps[index];
      if (!step) return;
      await native.show({
        ...step,
        ctaStyles: mergeCTA(
          defaultCTAStyles,
          tutorial.ctaStyles,
          step.ctaStyles,
        ),
        stepIndex: index,
        stepCount: tutorial.steps.length,
      });
    };
    const emitter = new NativeEventEmitter(native);
    const subscription = emitter.addListener(
      "SmartOnboardingAction",
      async ({ action }: { action: string }) => {
        if (!mounted || busy || !tutorial || finished) return;
        if (action !== "skip" && action !== "back" && action !== "next") return;
        busy = true;
        try {
          const ctaAction: TutorialCTAAction =
            action === "next" && index === tutorial.steps.length - 1
              ? "finish"
              : action;
          const step = tutorial.steps[index];
          if (!step) return;
          const theme = mergeCTA(
            defaultCTAStyles,
            tutorial.ctaStyles,
            step.ctaStyles,
          );
          const labelKey =
            ctaAction === "finish"
              ? "finishLabel"
              : ctaAction === "next"
                ? "nextLabel"
                : ctaAction === "back"
                  ? "backLabel"
                  : "skipLabel";
          const fallback =
            ctaAction === "finish"
              ? "Done"
              : ctaAction === "next"
                ? "Next"
                : ctaAction === "back"
                  ? "Back"
                  : "Skip";
          const legacy = step.actions as Record<string, unknown> | undefined;
          const label =
            theme[ctaAction]?.label ??
            (typeof legacy?.[labelKey] === "string"
              ? (legacy[labelKey] as string)
              : fallback);
          const event: TutorialCTAEvent = {
            tutorialId: tutorial.id,
            screenName,
            stepIndex: index,
            stepNumber: index + 1,
            totalSteps: tutorial.steps.length,
            stepTitle: step.title,
            action: ctaAction,
            label: label.slice(0, 60),
          };
          // Analytics is owned by the host application. Never block navigation
          // if its callback throws or the analytics SDK is unavailable.
          try {
            ctaCallback.current?.(event);
          } catch (error) {
            errorCallback.current?.(error);
          }
          if (
            action === "skip" ||
            (action === "next" && index === tutorial.steps.length - 1)
          ) {
            finished = true;
            await native.hide();
            done.current.add(tutorial.id);
            callback.current?.(tutorial.id, action === "skip");
          } else if (action === "next" || action === "back") {
            index = Math.max(
              0,
              Math.min(
                tutorial.steps.length - 1,
                index + (action === "next" ? 1 : -1),
              ),
            );
            await render();
          }
        } catch (error) {
          errorCallback.current?.(error);
          console.warn("[SmartOnboarding]", error);
        } finally {
          busy = false;
        }
      },
    );
    void native
      .hide()
      .then(() => render())
      .catch((error: unknown) => {
        errorCallback.current?.(error);
        console.warn("[SmartOnboarding]", error);
      });
    return () => {
      mounted = false;
      subscription.remove();
      void native.hide();
    };
  }, [screenName, tutorials, defaultCTAStyles]);
  return React.createElement(React.Fragment, null, children);
}
export default { showStep, hideTutorial, SmartOnboardingProvider };

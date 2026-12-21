import React, { useEffect, useRef, useState } from "react";
import {
  BackHandler,
  NativeEventEmitter,
  NativeModules,
  Platform,
} from "react-native";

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

      /**
       * Maximum time to wait for a selector target.
       * Defaults to 0 ms.
       * Set to 0 to disable retries.
       */
      waitMs?: number;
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
  /** Optional step override for the provider's RTL direction. Defaults to LTR. */
  isRTL?: boolean;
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
  illustration?: {
    uri: string;
    width?: number;
    height?: number;
  };
  image?: {
    uri: string;
    width?: number;
    height?: number;
  };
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
  /** Maximum presentations; 0 means unlimited. */
  maxDisplayCount?: number;
  steps: TutorialStep[];
  ctaStyles?: CTATheme;
}

export type TutorialCTAAction = "skip" | "back" | "next" | "finish";

export interface TutorialCTAEvent {
  tutorialId: string;
  screenName: string;
  stepIndex: number;
  stepNumber: number;
  totalSteps: number;
  stepTitle: string;
  action: TutorialCTAAction;
  label: string;
}

export interface OnboardingStorage {
  getItem(key: string): Promise<string | null | undefined>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export interface ProviderProps {
  screenName: string;
  tutorials: Tutorial[];
  children: React.ReactNode;
  /** Controls tutorial content direction; defaults to false (LTR). */
  isRTL?: boolean;
  defaultCTAStyles?: CTATheme;
  storage?: OnboardingStorage;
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

const prefix = "@noobdigital/smart-onboarding/display-count/";
const indexKey = "@noobdigital/smart-onboarding/tutorial-ids";

const countKey = (id: string) => `${prefix}${id}`;

const validLimit = (value: number | undefined): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value > 0;

let activeProvider: {
  reset: (id?: string) => Promise<void>;
  clear: () => Promise<void>;
} | null = null;

export async function resetTutorial(tutorialId: string): Promise<void> {
  if (!tutorialId) {
    throw new Error("tutorialId is required");
  }

  if (!activeProvider) {
    throw new Error("SmartOnboardingProvider is not mounted");
  }

  await activeProvider.reset(tutorialId);
}

export async function clearTutorialStorage(): Promise<void> {
  if (!activeProvider) {
    throw new Error("SmartOnboardingProvider is not mounted");
  }

  await activeProvider.clear();
}

export function SmartOnboardingProvider({
  screenName,
  tutorials,
  children,
  onComplete,
  onCTAPress,
  onError,
  defaultCTAStyles,
  storage,
  isRTL = false,
}: ProviderProps) {
  const done = useRef(new Set<string>());
  const counts = useRef(new Map<string, number>());

  const [revision, setRevision] = useState(0);

  const callback = useRef(onComplete);
  callback.current = onComplete;

  const ctaCallback = useRef(onCTAPress);
  ctaCallback.current = onCTAPress;

  const errorCallback = useRef(onError);
  errorCallback.current = onError;

  const report = (error: unknown) => {
    try {
      errorCallback.current?.(error);
    } catch (_) {
      /* host callback */
    }

    console.warn("[SmartOnboarding]", error);
  };

  const pending = useRef<Promise<void>>(Promise.resolve());

  const enqueue = (operation: () => Promise<void>): Promise<void> => {
    const result = pending.current.then(operation);

    pending.current = result.catch(() => {});

    return result;
  };

  const readIds = async (): Promise<string[]> => {
    if (!storage) return [];

    const raw = await storage.getItem(indexKey);

    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  };

  const saveCount = (id: string, value: number): Promise<void> =>
    enqueue(async () => {
      if (!storage) return;

      const ids = await readIds();

      if (!ids.includes(id)) {
        await storage.setItem(indexKey, JSON.stringify([...ids, id]));
      }

      await storage.setItem(countKey(id), String(value));
    });

  const controls = useRef({
    reset: async (_id?: string) => {},
    clear: async () => {},
  });

  controls.current = {
    reset: async (id?: string) => {
      if (!id) return;

      await enqueue(async () => {
        if (storage) {
          await storage.removeItem(countKey(id));

          const ids = await readIds();

          await storage.setItem(
            indexKey,
            JSON.stringify(ids.filter((item) => item !== id)),
          );
        }
      });

      counts.current.delete(id);
      done.current.delete(id);

      setRevision((n) => n + 1);
    },

    clear: async () => {
      await enqueue(async () => {
        if (!storage) return;

        const ids = await readIds();

        for (const id of ids) {
          await storage.removeItem(countKey(id));
        }

        await storage.removeItem(indexKey);
      });

      counts.current.clear();
      done.current.clear();

      setRevision((n) => n + 1);
    },
  };

  useEffect(() => {
    const controller = {
      reset: (id?: string) => controls.current.reset(id),
      clear: () => controls.current.clear(),
    };

    activeProvider = controller;

    return () => {
      if (activeProvider === controller) {
        activeProvider = null;
      }
    };
  }, []);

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
    let shown = false;

    // True only when the previous spotlight has been
    // hidden and the next target is still being resolved.
    let waiting = false;

    let backSubscription: ReturnType<
      typeof BackHandler.addEventListener
    > | null = null;

    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelRetry: (() => void) | null = null;

    const removeBackHandler = () => {
      backSubscription?.remove();
      backSubscription = null;
    };

    const clearRetry = () => {
      if (retryTimer !== null) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }

      cancelRetry?.();
      cancelRetry = null;

      waiting = false;
    };

    const dismissFailedTutorial = async (error: unknown) => {
      if (!mounted) return;

      finished = true;
      shown = false;

      clearRetry();
      removeBackHandler();

      if (
        error != null &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "CANCELLED"
      ) {
        return;
      }

      try {
        await native.hide();
      } catch (hideError) {
        if (mounted) {
          report(hideError);
        }
      }

      if (mounted) {
        report(error);
      }
    };

    /**
     * Retry only when a selector target has not mounted.
     * Keep the previous spotlight visible until the first
     * TARGET_NOT_FOUND response.
     */
    const showWithRetry = async (
      payload: TutorialStep & {
        stepIndex: number;
        stepCount: number;
      },
    ): Promise<boolean> => {
      const target = payload.target;

      const configuredWait =
        target.mode === "selector" ? (target.waitMs ?? 0) : 0;

      const waitMs =
        Number.isFinite(configuredWait) && configuredWait > 0
          ? Math.min(configuredWait, 60000)
          : 0;

      const deadline = Date.now() + waitMs;

      let previousHidden = false;

      try {
        while (mounted && !finished) {
          try {
            const success = await native.show(payload);

            if (!mounted || finished) {
              return false;
            }

            return success;
          } catch (error) {
            if (!mounted || finished) {
              return false;
            }

            const nativeError = error as {
              code?: string;
              message?: string;
            };

            const code = nativeError?.code ?? "";
            const message = nativeError?.message ?? "";

            const targetNotFound =
              code === "TARGET_NOT_FOUND" ||
              message.includes("TARGET_NOT_FOUND");

            if (!targetNotFound || waitMs === 0 || Date.now() >= deadline) {
              throw error;
            }

            // Hide only after confirming the next target
            // is missing. This avoids flicker when it exists.
            if (shown && !previousHidden) {
              await native.hide();

              if (!mounted || finished) {
                return false;
              }

              previousHidden = true;

              // No spotlight is visible during retries.
              // Android Back must not be blocked.
              waiting = true;
            }

            const remaining = deadline - Date.now();

            if (remaining <= 0) {
              throw error;
            }

            await new Promise<void>((resolve) => {
              cancelRetry = resolve;

              retryTimer = setTimeout(
                () => {
                  retryTimer = null;
                  cancelRetry = null;
                  resolve();
                },
                Math.min(250, remaining),
              );
            });
          }
        }

        return false;
      } finally {
        // Covers success, timeout, cancellation, and errors.
        waiting = false;
      }
    };

    const render = async () => {
      if (!tutorial || !mounted || finished) return;

      const step = tutorial.steps[index];

      if (!step) return;

      const success = await showWithRetry({
        ...step,
        isRTL: step.isRTL ?? isRTL,
        ctaStyles: mergeCTA(
          defaultCTAStyles,
          tutorial.ctaStyles,
          step.ctaStyles,
        ),
        stepIndex: index,
        stepCount: tutorial.steps.length,
      });

      if (!mounted || finished) return;

      if (!success) {
        throw new Error("SmartOnboarding failed to display tutorial step");
      }

      if (!shown) {
        shown = true;

        if (Platform.OS === "android") {
          backSubscription = BackHandler.addEventListener(
            "hardwareBackPress",
            () => {
              if (!mounted || finished) {
                return false;
              }

              // No overlay is visible while waiting.
              // Allow React Navigation to handle Back.
              if (waiting) {
                return false;
              }

              // Consume Back while a spotlight is active.
              if (!busy) {
                void handleAction("skip");
              }

              return true;
            },
          );
        }

        if (validLimit(tutorial.maxDisplayCount)) {
          const next = (counts.current.get(tutorial.id) ?? 0) + 1;

          counts.current.set(tutorial.id, next);

          try {
            await saveCount(tutorial.id, next);
          } catch (error) {
            if (mounted) {
              report(error);
            }
          }
        }
      }
    };

    const handleAction = async (action: string) => {
      if (!mounted || busy || !tutorial || finished || !shown) {
        return;
      }

      if (action !== "skip" && action !== "back" && action !== "next") {
        return;
      }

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

        try {
          ctaCallback.current?.(event);
        } catch (error) {
          try {
            errorCallback.current?.(error);
          } catch (_) {
            /* host callback */
          }
        }

        if (
          action === "skip" ||
          (action === "next" && index === tutorial.steps.length - 1)
        ) {
          finished = true;

          clearRetry();
          removeBackHandler();

          try {
            await native.hide();
          } catch (error) {
            if (mounted) {
              report(error);
            }
          }

          if (!mounted) return;

          if (!validLimit(tutorial.maxDisplayCount)) {
            done.current.add(tutorial.id);
          }

          callback.current?.(tutorial.id, action === "skip");
        } else {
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
        if (mounted) {
          await dismissFailedTutorial(error);
        }
      } finally {
        busy = false;
      }
    };

    const emitter = new NativeEventEmitter(native);

    const subscription = emitter.addListener(
      "SmartOnboardingAction",
      ({ action }: { action: string }) => {
        void handleAction(action);
      },
    );

    const start = async () => {
      try {
        if (
          tutorial &&
          validLimit(tutorial.maxDisplayCount) &&
          storage &&
          !counts.current.has(tutorial.id)
        ) {
          await pending.current;

          if (!mounted) return;

          const raw = await storage.getItem(countKey(tutorial.id));

          if (!mounted) return;

          const parsed = raw == null ? 0 : Number(raw);

          counts.current.set(
            tutorial.id,
            Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0,
          );
        }

        if (!mounted) return;

        await native.hide();

        if (!mounted) return;

        if (
          tutorial &&
          validLimit(tutorial.maxDisplayCount) &&
          (counts.current.get(tutorial.id) ?? 0) >= tutorial.maxDisplayCount
        ) {
          return;
        }

        await render();
      } catch (error) {
        if (mounted) {
          await dismissFailedTutorial(error);
        }
      }
    };

    void start();

    return () => {
      mounted = false;
      finished = true;

      clearRetry();
      removeBackHandler();
      subscription.remove();

      void native.hide();
    };
  }, [screenName, tutorials, defaultCTAStyles, storage, revision, isRTL]);

  return React.createElement(React.Fragment, null, children);
}

export default {
  showStep,
  hideTutorial,
  resetTutorial,
  clearTutorialStorage,
  SmartOnboardingProvider,
};

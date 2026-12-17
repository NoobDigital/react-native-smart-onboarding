# Smart Onboarding SampleApp

Replace the four TSX files at their corresponding paths in `example/SampleApp`.

## Demo
- Home: text selectors for Welcome and Smart Onboarding, followed by a circular `nativeId` spotlight on the feature icon.
- Profile: `accessibilityLabel` spotlight on the Account Settings card.
- Restart buttons on both screens replay the tutorial for the current screen by assigning fresh tutorial run IDs without remounting navigation.
- CTA analytics and completion callbacks remain wired at the root.

The `nativeID`, `collapsable={false}`, and accessibility label added here are **test fixtures in SampleApp only**. They are not SDK integration requirements. The SDK can only match IDs and labels already present in a host app. No coordinate fallback is provided on the ID/label test steps so unresolved selectors are visible instead of silently succeeding.

Note: if the third Home step cannot resolve, the provider reports `TARGET_NOT_FOUND` and cannot advance until the resolver is corrected. This is intentional for testing.

The sample has not been compiled against your local React Native dependencies in this environment.

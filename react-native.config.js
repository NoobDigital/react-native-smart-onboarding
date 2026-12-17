module.exports = {
  dependency: {
    platforms: {
      ios: { podspecPath: "./react-native-smart-onboarding.podspec" },
      android: {
        packageImportPath: "import com.smartonboarding.SmartOnboardingPackage;",
        packageInstance: "new SmartOnboardingPackage()",
      },
    },
  },
};

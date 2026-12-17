import { NativeModules } from 'react-native';
const { SmartOnboarding } = NativeModules;
if (!SmartOnboarding) throw new Error('SmartOnboarding native module not linked. Rebuild the app after installation.');
export default SmartOnboarding as { show(step: unknown): Promise<boolean>; hide(): Promise<boolean> };

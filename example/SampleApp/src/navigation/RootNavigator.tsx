import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';

export type RootStackParamList = {
  HomeScreen: undefined;
  ProfileScreen: undefined;
};

type Props = { restartTutorial: () => void };
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator({ restartTutorial }: Props) {
  return (
    <Stack.Navigator initialRouteName="HomeScreen" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeScreen">
        {props => <HomeScreen {...props} restartTutorial={restartTutorial} />}
      </Stack.Screen>
      <Stack.Screen name="ProfileScreen">
        {props => <ProfileScreen {...props} restartTutorial={restartTutorial} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

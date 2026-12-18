import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { clearTutorialStorage } from '@noobdigital/react-native-smart-onboarding';

type Props = NativeStackScreenProps<RootStackParamList, 'HomeScreen'> & {
  restartTutorial: () => void;
};

export default function HomeScreen({ navigation, restartTutorial }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Welcome to Noob Digital</Text>
      <Text style={styles.subtitle}>Native React Native Smart Onboarding</Text>
      <View style={styles.card}>
        <View nativeID="home-feature-icon" collapsable={false} style={styles.featureIcon}>
          <Text style={styles.featureIconText}>★</Text>
        </View>
        <Text style={styles.cardTitle}>Smart Onboarding</Text>
        <Text>Configure once. Reuse tutorials across screens.</Text>
      </View>
      <Pressable style={styles.button} onPress={() => navigation.navigate('ProfileScreen')}>
        <Text style={styles.buttonText}>Open Profile</Text>
      </Pressable>
      <Pressable style={styles.resetButton} onPress={restartTutorial} accessibilityRole="button">
        <Text style={styles.resetText}>Restart Home Tutorial</Text>
      </Pressable>
         <Pressable style={styles.resetButton} onPress={clearTutorialStorage} accessibilityRole="button">
        <Text style={styles.resetText}>Clear Tutorial Storage</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 24, paddingTop: 110 },
  heading: { fontSize: 25, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 14, color: '#64748B', marginTop: 8, marginBottom: 32 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 22, marginBottom: 24 },
  featureIcon: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  featureIconText: { color: '#B45309', fontSize: 30 },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, color: '#111827' },
  button: { backgroundColor: '#6C63FF', padding: 16, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
  resetButton: { borderWidth: 1, borderColor: '#6C63FF', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  resetText: { color: '#4F46E5', fontWeight: '700' },
});

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileScreen'> & {
  restartTutorial: () => void;
};

export default function ProfileScreen({ navigation, restartTutorial }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Profile</Text>
      <View
        style={styles.card}
        accessible={true}
        accessibilityLabel="Account settings card"
      >
        <Text style={styles.cardTitle}>Account Settings</Text>
        <Text>Manage your personal information and preferences.</Text>
      </View>
      <Pressable style={styles.button} onPress={() => navigation.goBack()}>
        <Text style={styles.buttonText}>Back to Home</Text>
      </Pressable>
      <Pressable style={styles.resetButton} onPress={restartTutorial} accessibilityRole="button">
        <Text style={styles.resetText}>Restart Profile Tutorial</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 24, paddingTop: 110 },
  heading: { fontSize: 25, fontWeight: '700', color: '#111827', marginBottom: 32 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 22, marginBottom: 24 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 8 },
  button: { backgroundColor: '#6C63FF', padding: 16, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
  resetButton: { borderWidth: 1, borderColor: '#6C63FF', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  resetText: { color: '#4F46E5', fontWeight: '700' },
});

import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { clearTutorialStorage } from '@noobdigital/react-native-smart-onboarding';

type Props = NativeStackScreenProps<RootStackParamList, 'HomeScreen'> & {
  restartTutorial: () => void;
};

export default function HomeScreen({ navigation, restartTutorial }: Props) {
  const handleClearStorage = async () => {
    try {
      await clearTutorialStorage();
      console.log('Tutorial storage cleared');
    } catch (error) {
      console.warn('Unable to clear tutorial storage', error);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.heading}>Welcome to Noob Digital</Text>

      <Text style={styles.subtitle}>
        Native React Native Smart Onboarding
      </Text>

      <View style={styles.card}>
        <View
          nativeID="home-feature-icon"
          collapsable={false}
          style={styles.featureIcon}
        >
          <Text style={styles.featureIconText}>★</Text>
        </View>

        <Text style={styles.cardTitle}>Smart Onboarding</Text>

        <Text>Configure once. Reuse tutorials across screens.</Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('ProfileScreen')}
      >
        <Text style={styles.buttonText}>Open Profile</Text>
      </Pressable>

      <Pressable
        style={styles.resetButton}
        onPress={restartTutorial}
        accessibilityRole="button"
      >
        <Text style={styles.resetText}>Restart Home Tutorial</Text>
      </Pressable>

      <Pressable
        style={styles.resetButton}
        onPress={handleClearStorage}
        accessibilityRole="button"
      >
        <Text style={styles.resetText}>Clear Tutorial Storage</Text>
      </Pressable>

      {/* v0.3.0: Off-screen spotlight testing */}

      <View style={styles.spacer}>
        <Text style={styles.spacerText}>
          Scroll down to discover more features
        </Text>
      </View>

      <Pressable
        nativeID="home-offscreen-cta"
        collapsable={false}
        accessibilityLabel="Explore advanced features"
        accessibilityRole="button"
        style={styles.button}
        onPress={() => console.log('Off-screen CTA pressed')}
      >
        <Text style={styles.buttonText}>
          Explore Advanced Features
        </Text>
      </Pressable>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 24,
    paddingTop: 110,
    paddingBottom: 160,
  },
  heading: {
    fontSize: 25,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
    marginBottom: 32,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    marginBottom: 24,
  },
  featureIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  featureIconText: {
    color: '#B45309',
    fontSize: 30,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    color: '#111827',
  },
  button: {
    backgroundColor: '#6C63FF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  resetButton: {
    borderWidth: 1,
    borderColor: '#6C63FF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  resetText: {
    color: '#4F46E5',
    fontWeight: '700',
  },

  // v0.3.0 testing
  spacer: {
    height: 700,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spacerText: {
    color: '#64748B',
    fontSize: 16,
    textAlign: 'center',
  },
});
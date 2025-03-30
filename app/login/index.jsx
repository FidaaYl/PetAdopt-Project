import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import Colors from './../../constants/Colors';
import * as WebBrowser from 'expo-web-browser';
import { useOAuth } from '@clerk/clerk-expo';
import React, { useCallback } from 'react';
import * as Linking from 'expo-linking';
import { useTranslation } from 'react-i18next'; // Import useTranslation

// Handle any pending authentication sessions
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { t } = useTranslation(); // Initialize useTranslation
  const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });

  const onPress = useCallback(async () => {
    try {
      const { createdSessionId, setActive } = await startOAuthFlow({
        redirectUrl: Linking.createURL('/(tabs)/home', { scheme: 'myapp' }),
      });
      if (createdSessionId) {
        setActive({ session: createdSessionId });
      } else {
        // Handle missing requirements, such as MFA
      }
    } catch (err) {
      console.error(JSON.stringify(err, null, 2));
    }
  }, [startOAuthFlow]);

  return (
    <View style={styles.container}>
      <Image
        source={require('./../../assets/images/pett-removebg-preview.png')}
        style={styles.image}
      />
      <View style={styles.content}>
        <Text style={styles.title}>{t('loginTitle')}</Text> {/* Translate Title */}
        <Text style={styles.subtitle}>
          {t('loginSubtitle')} {/* Translate Subtitle */}
        </Text>
      </View>
      <Pressable onPress={onPress} style={styles.button}>
        <Text style={styles.buttonText}>{t('loginGetStarted')}</Text> {/* Translate Button Text */}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },
  image: {
    width: '100%',
    height: 400,
    resizeMode: 'contain',
  },
  content: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'outfit-bold',
    fontSize: 30,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: 'outfit',
    fontSize: 18,
    textAlign: 'center',
    color: Colors.GRAY,
  },
  button: {
    padding: 14,
    backgroundColor: Colors.PRIMARY,
    width: '90%',
    borderRadius: 14,
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    marginHorizontal: 20,
  },
  buttonText: {
    fontFamily: 'outfit-medium',
    fontSize: 20,
    textAlign: 'center',
    color: 'white',
  },
});
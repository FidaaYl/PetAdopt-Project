import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import Colors from './../../constants/Colors';
import * as WebBrowser from 'expo-web-browser';
import { useOAuth } from '@clerk/clerk-expo';
import React, { useCallback } from 'react';
import * as Linking from 'expo-linking';

// Handle any pending authentication sessions
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' });

  const onPress = useCallback(async () => {
    try {
      // Start the authentication process by calling `startOAuthFlow()`
      const { createdSessionId, setActive } = await startOAuthFlow({
        redirectUrl: Linking.createURL('/(tabs)/home', { scheme: 'myapp' }),
      });
      // If sign in was successful, set the active session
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
        <Text style={styles.title}>Meet your new pet!</Text>
        <Text style={styles.subtitle}>
          Let's start a new journey together with your new pet!
        </Text>
      </View>
      <Pressable onPress={onPress} style={styles.button}>
        <Text style={styles.buttonText}>Get Started</Text>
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
    height: 400, // Adjust height as needed
    resizeMode: 'contain',
  },
  content: {
    flex: 1,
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
    width: '100%',
    borderRadius: 14,
    position: 'absolute', // Position the button absolutely
    bottom: 20, // Place it at the bottom with some margin
    alignSelf: 'center', // Center horizontally
    marginHorizontal: 20, // Add horizontal margin for better spacing
  },
  buttonText: {
    fontFamily: 'outfit-medium',
    fontSize: 20,
    textAlign: 'center',
    color: 'white',
  },
});
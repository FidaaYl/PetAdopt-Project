import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import Colors from "./../../constants/Colors";
import * as WebBrowser from "expo-web-browser";
import { useOAuth } from "@clerk/clerk-expo";
import React, { useCallback } from "react";
import * as Linking from "expo-linking";
import { useTranslation } from "react-i18next"; // Import useTranslation

// Handle any pending authentication sessions
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { t } = useTranslation(); // Initialize useTranslation
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });

  const onPress = useCallback(async () => {
    try {
      // Ensure the redirect URL scheme matches your app.json/app.config.js capabilities.scheme
      const redirectUrl = Linking.createURL('/(tabs)/home', { scheme: 'com.yourappname' }); // Example: Replace 'com.yourappname' with your actual scheme
      console.log("OAuth Redirect URL:", redirectUrl); // Log the generated URL for debugging

      const { createdSessionId, setActive } = await startOAuthFlow({
         redirectUrl: redirectUrl, // Use the generated URL
      });

      if (createdSessionId && setActive) { // Check if setActive is also available
        setActive({ session: createdSessionId });
        // Navigation usually happens automatically or via Clerk state changes handled elsewhere
      } else {
        // Handle cases where sign-in requires more steps (e.g., MFA) or failed
        console.warn("OAuth flow completed without creating a session or setActive function.");
      }
    } catch (err) {
      console.error("OAuth Error:", JSON.stringify(err, null, 2));
      // Optionally show an error message to the user
    }
  }, [startOAuthFlow]); // Removed setActive from dependencies as it's returned by the hook call

  return (
    <View style={styles.container}>
      <Image
        source={require("./../../assets/images/pett-removebg-preview.png")}
        style={styles.image}
      />
      {/* FIX: Add empty fragment to consume potential whitespace */}
      {}
      <View style={styles.content}>
        <Text style={styles.title}>{t('loginTitle')}</Text>
        {/* FIX: Add empty fragment to consume potential whitespace (less likely needed here but safe) */}
        {}
        <Text style={styles.subtitle}>
          {t('loginSubtitle')}
        </Text>
      </View>
      {/* FIX: Add empty fragment to consume potential whitespace */}
      {}
      {/* Position the button relative to the container, not absolutely if possible, or ensure container has flex:1 */}
      <Pressable onPress={onPress} style={styles.button}>
        <Text style={styles.buttonText}>{t('loginGetStarted')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, // Important for positioning absolute elements relative to the container
    backgroundColor: Colors.WHITE,
    alignItems: 'center', // Center items horizontally
    // Remove justifyContent if using absolute positioning for the button
  },
  image: {
    width: '100%',
    // Adjust height as needed, maybe use a percentage or fixed value
    height: '50%', // Example: 50% of screen height
    resizeMode: 'contain',
    marginTop: 40, // Add some top margin if needed
  },
  content: {
    paddingHorizontal: 20, // Only horizontal padding needed if container centers items
    alignItems: 'center',
    marginTop: 20, // Space between image and text content
    width: '90%', // Limit width of text content
  },
  title: {
    fontFamily: "outfit-bold",
    fontSize: 30,
    textAlign: "center",
    marginBottom: 10,
    color: Colors.DARK_GRAY, // Ensure text color is defined
  },
  subtitle: {
    fontFamily: "outfit",
    fontSize: 18,
    textAlign: "center",
    color: Colors.GRAY,
  },
  button: {
    paddingVertical: 16, // Increased padding for better touch area
    paddingHorizontal: 20,
    backgroundColor: Colors.PRIMARY,
    width: '90%', // Relative width
    borderRadius: 14,
    position: 'absolute', // Position at the bottom
    bottom: 30, // Adjust distance from bottom
    // Remove alignSelf if container uses alignItems: 'center'
    // marginHorizontal: 20, // Not needed with width: '90%' and centered container
    shadowColor: "#000", // Add shadow for depth
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    fontFamily: 'outfit-medium',
    fontSize: 18, // Slightly smaller font size for better fit
    textAlign: 'center',
    color: Colors.WHITE, // Explicitly set color
  },
});

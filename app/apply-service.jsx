// --- File: app/apply-service.jsx ---

import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  ScrollView,
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native"; // Added Alert
import { Stack, useRouter } from "expo-router";
import ProviderForm from "../components/services/ProviderForm";
import Colors from "../constants/Colors";

export default function ApplyServiceScreen() {
  const router = useRouter();

  const handleFormSubmit = (formData) => {
    console.log("Service Provider Form Submitted:", formData);
    // TODO: Add Firebase logic here
    // --- Use plain text alert ---
    Alert.alert("Success", "Application submitted!");
    // --- ---
    router.back();
  };

  const handleFormCancel = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* --- Use plain text title --- */}
      <Stack.Screen options={{ title: "Join Us" }} />
      {/* --- --- */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <ProviderForm
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BACKGROUND_LIGHT,
  },
  scrollContainer: {
    padding: 20,
    flexGrow: 1,
  },
});

// --- File: app/service-details.jsx ---

import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useNavigation, Stack } from "expo-router";
import Colors from "../constants/Colors";
import ProviderInfo from "../components/ServiceDetails/ProviderInfo";
import ProviderSubInfo from "../components/ServiceDetails/ProviderSubInfo";
import AboutProvider from "../components/ServiceDetails/AboutProvider";
import ContactActions from "../components/ServiceDetails/ContactActions";
// --- Import the new StoreItems component ---
import StoreItems from "../components/ServiceDetails/StoreItems"; // Adjust path if needed
import SpaServices from "../components/ServiceDetails/SpaServices"; // Adjust path if needed
import AvailabilityPricing from "../components/ServiceDetails/AvailabilityPricing"; // Adjust path if needed

// --- ---

export default function ServiceDetailsScreen() {
  const params = useLocalSearchParams();
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    if (params?.id) {
      setProvider(params);
      if (loading) setLoading(false);
    } else {
      if (loading) setLoading(false);
    }
  }, [params?.id]);

  useEffect(() => {
    navigation.setOptions({
      headerTransparent: true,
      headerTitle: "",
      headerTintColor: Colors.PRIMARY,
    });
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.PRIMARY} />
      </View>
    );
  }

  if (!provider) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Service details not found.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1, backgroundColor: Colors.BACKGROUND_LIGHT }}>
        <ProviderInfo provider={provider} />
        <ProviderSubInfo provider={provider} />
        <AboutProvider provider={provider} />
        {/* Conditionally render StoreItems section */}
        {provider.serviceType === "store" && (
          <StoreItems providerId={provider.id} />
        )}

        {/* === Conditionally render SpaServices section === */}
        {provider.serviceType === "spa" && (
          <SpaServices providerId={provider.id} /> // Pass provider ID
        )}

        {/* === Conditionally render AvailabilityPricing section === */}
        {(provider.serviceType === "nanny" ||
          provider.serviceType === "trainer") && (
          <AvailabilityPricing provider={provider} /> // Pass full provider object for now
        )}
        {/* === End Conditional Section === */}

        <ContactActions provider={provider} />
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

// --- Styles (remain the same) ---
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.BACKGROUND_LIGHT,
  },
  errorText: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
  },
});

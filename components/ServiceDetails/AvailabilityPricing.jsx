// --- File: components/ServiceDetails/AvailabilityPricing.jsx ---

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Colors from "../../constants/Colors"; // Adjust path if needed
import Ionicons from "@expo/vector-icons/Ionicons"; // For icons

// Dummy data for placeholder pricing options (replace with actual data later)
// Structure assumes different providers might have different options
const getDummyPricing = (serviceType) => {
  if (serviceType === "nanny") {
    return [
      {
        id: "price-001",
        duration: "Per Hour",
        price: "$25 - $35",
        icon: "time-outline",
      },
      {
        id: "price-002",
        duration: "Full Day (8 hrs)",
        price: "$150 - $220",
        icon: "calendar-outline",
      },
      {
        id: "price-003",
        duration: "Overnight Stay",
        price: "$100 + Hourly Rate",
        icon: "moon-outline",
      },
    ];
  } else if (serviceType === "trainer") {
    return [
      {
        id: "price-004",
        duration: "Single Session (1 hr)",
        price: "$60 - $90",
        icon: "time-outline",
      },
      {
        id: "price-005",
        duration: "Package (5 Sessions)",
        price: "$275 - $400",
        icon: "file-tray-stacked-outline",
      },
      {
        id: "price-006",
        duration: "Behavior Consultation",
        price: "$120+",
        icon: "chatbubble-ellipses-outline",
      },
    ];
  }
  return []; // Return empty if not nanny or trainer
};

// Component to render a single pricing item
const PricingItem = ({ item }) => (
  <View style={styles.pricingItem}>
    <Ionicons
      name={item.icon || "cash-outline"}
      size={20}
      color={Colors.PRIMARY}
      style={styles.pricingIcon}
    />
    <View style={styles.pricingTextContainer}>
      <Text style={styles.pricingDuration}>{item.duration}</Text>
      <Text style={styles.pricingPrice}>{item.price}</Text>
    </View>
  </View>
);

// Main component for the section
export default function AvailabilityPricing({ provider }) {
  // Accept the full provider object

  // TODO: Fetch actual pricing options based on provider.id from backend/Firestore later

  const pricingOptions = getDummyPricing(provider.serviceType); // Get dummy data based on type

  // Don't render anything if there are no pricing options listed
  if (!pricingOptions || pricingOptions.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Section Title */}
      <Text style={styles.sectionTitle}>Pricing & Availability</Text>

      {/* Vertical List of Pricing Options */}
      {pricingOptions.map((item) => (
        <PricingItem key={item.id} item={item} />
      ))}
    </View>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    marginTop: 20, // Space above the section
    paddingHorizontal: 20, // Indent content like other sections
  },
  sectionTitle: {
    fontFamily: "outfit-bold",
    fontSize: 20,
    marginBottom: 15,
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
  },
  pricingItem: {
    flexDirection: "row",
    alignItems: "center", // Align icon and text vertically
    backgroundColor: Colors.WHITE, // White background for item row
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 10, // Space between pricing items
    borderWidth: 1,
    borderColor: Colors.BORDER_LIGHT || "#eee",
  },
  pricingIcon: {
    marginRight: 15, // Space between icon and text block
  },
  pricingTextContainer: {
    flex: 1, // Allow text to take remaining space
  },
  pricingDuration: {
    fontFamily: "outfit-medium",
    fontSize: 15,
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
    marginBottom: 2,
  },
  pricingPrice: {
    fontFamily: "outfit",
    fontSize: 14,
    color: Colors.GRAY, // Use secondary color for price
  },
});

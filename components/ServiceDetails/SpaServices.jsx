// --- File: components/ServiceDetails/SpaServices.jsx ---

import React from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import Colors from "../../constants/Colors"; // Adjust path if needed
import Ionicons from "@expo/vector-icons/Ionicons"; // For icons next to services

// Dummy data for placeholder spa services (replace with actual data later)
const dummySpaServices = [
  {
    id: "spaitem-001",
    name: "Full Groom (Bath, Haircut, Nails)",
    icon: "cut-outline",
  },
  { id: "spaitem-002", name: "Bath & Brush Out", icon: "water-outline" },
  { id: "spaitem-003", name: "Nail Trim & Grind", icon: "paw-outline" },
  { id: "spaitem-004", name: "Teeth Brushing", icon: "happy-outline" }, // Using generic icons
  { id: "spaitem-005", name: "De-shedding Treatment", icon: "layers-outline" },
  { id: "spaitem-006", name: "Blueberry Facial", icon: "leaf-outline" },
];

// Component to render a single spa service list item
const SpaServiceItem = ({ item }) => (
  <View style={styles.serviceItem}>
    <Ionicons
      name={item.icon || "checkmark-circle-outline"}
      size={20}
      color={Colors.PRIMARY}
      style={styles.serviceIcon}
    />
    <Text style={styles.serviceName}>{item.name}</Text>
    {/* You could add price here later if needed */}
  </View>
);

// Main component for the section
export default function SpaServices({ providerId }) {
  // Accept providerId to fetch items later

  // TODO: Fetch actual services offered by this specific spa providerId from backend/Firestore

  const servicesToDisplay = dummySpaServices; // Use dummy data for now

  // Don't render anything if there are no services listed
  if (!servicesToDisplay || servicesToDisplay.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Section Title */}
      <Text style={styles.sectionTitle}>Spa Services Offered</Text>

      {/* Vertical List of Services */}
      {/* Using map instead of FlatList for simpler short lists */}
      {servicesToDisplay.map((item) => (
        <SpaServiceItem key={item.id} item={item} />
      ))}
      {/* Alternatively, use FlatList if list can be very long */}
      {/* <FlatList
                data={servicesToDisplay}
                renderItem={({ item }) => <SpaServiceItem item={item} />}
                keyExtractor={(item) => item.id}
                scrollEnabled={false} // Disable scroll if nested in ScrollView
            /> */}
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
    // Removed paddingHorizontal, handled by container now
  },
  serviceItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.WHITE, // White background for item row
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 8, // Space between service items
    borderWidth: 1,
    borderColor: Colors.BORDER_LIGHT || "#eee",
  },
  serviceIcon: {
    marginRight: 12, // Space between icon and text
  },
  serviceName: {
    fontFamily: "outfit",
    fontSize: 15,
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
    flexShrink: 1, // Allow text to wrap or shrink if needed
  },
});

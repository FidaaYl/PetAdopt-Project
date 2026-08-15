// --- File: components/ServiceDetails/ProviderSubInfo.jsx ---
import { View, Text, StyleSheet } from "react-native";
import React from "react";
import ProviderSubInfoCard from "./ProviderSubInfoCard"; // Import the refactored card
import Colors from "../../constants/Colors";

export default function ProviderSubInfo({ provider }) {
  // Determine status display
  const statusAvailable = provider?.status === "available";
  const statusText = statusAvailable ? "Available" : "Closed";
  const statusColor = statusAvailable ? "#00A36C" : Colors.ERROR || "red";

  return (
    // Adopt PetSubInfo container style
    <View style={styles.gridContainer}>
      {/* Row 1 */}
      <View style={styles.row}>
        <ProviderSubInfoCard
          iconName={"pricetag-outline"}
          title={"Type"}
          value={provider?.serviceType || "N/A"}
        />
        <ProviderSubInfoCard
          iconName={"time-outline"}
          title={"Hours"}
          value={provider?.openingTime || "N/A"}
        />
      </View>
      {/* Row 2 */}
      <View style={styles.row}>
        {/* Status Card */}
        <View style={styles.cardContainer}>
          <View style={styles.iconBackground}>
            {/* Status Dot as Icon Background */}
            <View
              style={[styles.statusDot, { backgroundColor: statusColor }]}
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.titleText}>{"Status"}</Text>
            <Text style={[styles.valueText, { color: statusColor }]}>
              {statusText}
            </Text>
          </View>
        </View>

        {/* Phone Card or Spacer */}
        {provider?.phone ? (
          <ProviderSubInfoCard
            iconName={"call-outline"}
            title={"Phone"}
            value={provider.phone}
          />
        ) : (
          // Empty view to maintain grid structure if phone is missing
          <View style={{ flex: 1, margin: 5 }} />
        )}
      </View>
    </View>
  );
}

// Styles mimicking PetSubInfo and PetSubInfoCard
const styles = StyleSheet.create({
  gridContainer: {
    paddingHorizontal: 15, // Use less horizontal padding than PetSubInfo? Adjust as needed.
    paddingVertical: 10,
    marginTop: 0, // Removed top margin as it follows ProviderInfo overlap
  },
  row: {
    flexDirection: "row",
    // Removed gap, margin on cards handles spacing
  },
  // Styles replicated from ProviderSubInfoCard for Status card
  cardContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.WHITE,
    padding: 12,
    margin: 5,
    borderRadius: 10,
    gap: 12,
    flex: 1,
  },
  iconBackground: {
    // Removed background color, just using dot
  },
  textContainer: {
    flex: 1,
  },
  titleText: {
    fontFamily: "outfit",
    fontSize: 13,
    color: Colors.GRAY,
    marginBottom: 2,
  },
  valueText: {
    fontFamily: "outfit-medium",
    fontSize: 15,
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
    // Status color is applied inline
  },
  statusDot: {
    // Style for the status dot itself
    width: 24, // Make dot size similar to icon area
    height: 24,
    borderRadius: 12, // Make it circular
    // Added margin to align with text like icon would
    marginRight: 2,
  },
});

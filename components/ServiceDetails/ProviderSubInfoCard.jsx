// --- File: components/ServiceDetails/ProviderSubInfoCard.jsx ---
import { View, Text, StyleSheet } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function ProviderSubInfoCard({ iconName, title, value }) {
  return (
    // Adopt PetSubInfoCard styling
    <View style={styles.cardContainer}>
      {/* Icon */}
      <View style={styles.iconBackground}>
        <Ionicons
          name={iconName || "information-circle-outline"} // Provide a default icon
          size={24} // Adjust size
          color={Colors.PRIMARY || "#F97316"} // Use primary color for icon
        />
      </View>
      {/* Text Content */}
      <View style={styles.textContainer}>
        <Text style={styles.titleText}>{title}</Text>
        <Text style={styles.valueText} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.WHITE, // White background
    padding: 12, // Adjust padding
    margin: 5, // Keep margin
    borderRadius: 10, // Rounded corners
    gap: 12, // Gap between icon and text
    flex: 1, // Take up equal space in the row
    // Add subtle shadow/border if desired
    // elevation: 1,
    // borderColor: Colors.BORDER_LIGHT,
    // borderWidth: 1,
  },
  iconBackground: {
    // Optional background for icon - remove if not needed
    // backgroundColor: Colors.PRIMARY_ORANGE_LIGHT || Colors.LIGHT_PRIMARY || '#FED7AA',
    // padding: 8,
    // borderRadius: 8,
  },
  textContainer: {
    flex: 1, // Allow text to take remaining space
  },
  titleText: {
    fontFamily: "outfit",
    fontSize: 13, // Smaller title
    color: Colors.GRAY,
    marginBottom: 2, // Space between title and value
  },
  valueText: {
    fontFamily: "outfit-medium",
    fontSize: 15, // Slightly larger value text
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
  },
});

// --- File: components/home/ServiceCategoryCard.jsx ---

import React from "react";
// --- Import BOTH Image and Ionicons ---
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
// --- ---
import Colors from "../../constants/Colors"; // Adjust path if needed

const ServiceCategoryCard = ({ item, onPress, isSelected }) => {
  const handlePress = () => {
    if (onPress && item?.key) {
      onPress(item.key);
    } else {
      console.warn(
        "onPress handler or item key missing for ServiceCategoryCard"
      );
    }
  };

  // Determine styling based on selection state
  const borderColor = isSelected ? Colors.PRIMARY : "transparent";
  const textColor = isSelected ? Colors.PRIMARY : Colors.GRAY;
  const textFontFamily = isSelected ? "outfit-medium" : "outfit";
  const iconColor = isSelected ? Colors.WHITE : Colors.DARK_GRAY; // Color for Ionicons
  const circleBackgroundColor = isSelected
    ? Colors.PRIMARY
    : item.color || Colors.SOFT_BEIGE; // Background for circle

  // --- Determine if iconName is a URL or an Ionicons name ---
  const isUrl =
    typeof item.iconName === "string" && item.iconName.startsWith("http");
  // --- ---

  return (
    <Pressable onPress={handlePress} style={styles.cardContainer}>
      {/* Circle background view */}
      <View
        style={[
          styles.circleBackground,
          { backgroundColor: circleBackgroundColor }, // Apply dynamic background
          { borderColor: borderColor, borderWidth: isSelected ? 2 : 0 }, // Apply dynamic border
        ]}
      >
        {/* --- Conditionally render Image or Ionicons --- */}
        {isUrl ? (
          // Render Image if iconName is a URL
          <Image
            source={{ uri: item.iconName }}
            style={styles.iconImage}
            resizeMode="contain"
          />
        ) : (
          // Render Ionicons if iconName is NOT a URL (assuming it's an icon name)
          <Ionicons
            // Use iconName or a fallback Ionicons name
            name={item.iconName || "ellipse-outline"}
            size={30} // Ionicons size
            color={iconColor} // Use dynamic color for Ionicons
          />
        )}
        {/* --- --- */}
      </View>
      {/* Text label */}
      <Text
        style={[
          styles.labelText,
          { color: textColor, fontFamily: textFontFamily },
        ]}
        numberOfLines={1}
      >
        {item.name || "Category"}
      </Text>
    </Pressable>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  cardContainer: {
    alignItems: "center",
    marginHorizontal: 8,
    paddingVertical: 5,
    width: 75,
  },
  circleBackground: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
    overflow: "hidden",
    borderWidth: 2,
    // Border color applied dynamically
  },
  iconImage: {
    // Style for when Image is rendered
    width: "70%",
    height: "70%",
  },
  // No specific style needed for Ionicons, size/color set directly
  labelText: {
    // Style applied dynamically based on selection state
    fontSize: 12,
    fontFamily: "outfit",
    textAlign: "center",
  },
});

export default ServiceCategoryCard;

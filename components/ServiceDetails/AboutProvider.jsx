// --- File: components/ServiceDetails/AboutProvider.jsx ---
import { View, Text, Pressable, StyleSheet } from "react-native";
import React, { useState } from "react";
import Colors from "../../constants/Colors";

export default function AboutProvider({ provider }) {
  const [readMore, setReadmore] = useState(true);
  const description = provider?.description || "No description provided.";

  // Only show Read More if description might be truncated (e.g., more than 3 lines worth)
  const showReadMoreButton = description.length > 150; // Adjust limit based on font/line height

  return (
    // Adopt AboutPet container style (simple padding)
    <View style={styles.aboutContainer}>
      {/* Title */}
      <Text style={styles.aboutTitle}>About</Text>
      {/* Description Text */}
      <Text
        numberOfLines={readMore ? 3 : undefined} // Show 3 lines initially
        style={styles.aboutDescription}
      >
        {description}
      </Text>
      {/* Read More Button */}
      {readMore && showReadMoreButton && (
        <Pressable
          onPress={() => setReadmore(false)}
          style={{ alignSelf: "flex-start" }}
        >
          <Text style={styles.readMoreLink}>Read More</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  aboutContainer: {
    padding: 20, // Padding like AboutPet
    marginTop: 10, // Add some space above
  },
  aboutTitle: {
    fontFamily: "outfit-bold", // Use bold font
    fontSize: 20, // Title size
    marginBottom: 10,
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
  },
  aboutDescription: {
    fontFamily: "outfit",
    fontSize: 15, // Standard text size
    lineHeight: 22, // Improve readability
    color: Colors.GRAY, // Secondary text color
  },
  readMoreLink: {
    fontFamily: "outfit-medium",
    fontSize: 14,
    color: Colors.PRIMARY, // Use primary accent color for link
    marginTop: 5, // Space above link
  },
});

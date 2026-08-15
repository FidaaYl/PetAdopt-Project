// --- File: components/ServiceDetails/ProviderInfo.jsx ---
import { View, Text, Image, StyleSheet } from "react-native";
import React from "react";
import Colors from "../../constants/Colors"; // Adjust path if needed
import Ionicons from "@expo/vector-icons/Ionicons";

// Placeholder image (ensure path is correct relative to THIS file)
const placeholderImage = require("../../assets/images/paws.png");

// --- Helper function or mapping to get the required image source ---
// (Make sure paths inside require() are correct relative to ProviderInfo.jsx)
const getLocalImageSource = (imagePathString) => {
  // Log the path being checked for debugging
  // console.log("Attempting to load image path:", imagePathString);

  switch (imagePathString) {
    // These require paths MUST be correct relative to this file (ProviderInfo.jsx)
    // If ProviderInfo.jsx is in components/ServiceDetails/, then ../../assets/... is likely correct
    case "../assets/images/VetPet.jpg":
      return require("../../assets/images/VetPet.jpg");
    case "../assets/images/SpaPet.jpg":
      return require("../../assets/images/SpaPet.jpg");
    case "../assets/images/StorePet.png":
      return require("../../assets/images/StorePet.png");
    case "../assets/images/Petsitter.jpg":
      return require("../../assets/images/Petsitter.jpg");
    case "../assets/images/CentralVet.png":
      return require("../../assets/images/CentralVet.png");
    case "../assets/images/Spa.jpg":
      return require("../../assets/images/Spa.jpg");
    // Add cases for any other local images used in your dummy data
    default:
      // If the path string is empty, null, undefined, or doesn't match, use placeholder
      console.warn("Image path not recognized or invalid:", imagePathString);
      return placeholderImage;
  }
};
// --- End Helper ---

export default function ProviderInfo({ provider }) {
  // --- Get the correct image source using the helper ---
  const imageSource = getLocalImageSource(provider?.imageUrl);
  // --- ---

  return (
    <View>
      {/* Large Image */}
      <Image
        // --- Use the imageSource determined by the helper function ---
        source={imageSource}
        // --- ---
        style={styles.image}
        // defaultSource={placeholderImage} // Less critical now, but can keep
      />
      {/* Info Container Overlapping Image */}
      <View style={styles.infoContainer}>
        {/* Provider Name */}
        <Text style={styles.name}>{provider?.name || "Service Provider"}</Text>
        {/* Location */}
        <View style={styles.locationContainer}>
          <Ionicons name="location-sharp" size={18} color={Colors.GRAY} />
          <Text style={styles.locationText}>
            {provider?.location || "Location Unknown"}
          </Text>
        </View>
        {/* Add Service Type if needed */}
        <Text style={styles.typeText}>
          {provider?.serviceType || "Service"}
        </Text>
      </View>
    </View>
  );
}

// --- Styles (remain the same) ---
const styles = StyleSheet.create({
  image: {
    width: "100%",
    height: 320,
    resizeMode: "cover",
    backgroundColor: Colors.BORDER_LIGHT || "#eee",
  },
  infoContainer: {
    padding: 20,
    marginTop: -30,
    backgroundColor: Colors.BACKGROUND_LIGHT || "#F9FAFB",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  name: {
    fontFamily: "outfit-bold",
    fontSize: 26,
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 4,
  },
  locationText: {
    fontFamily: "outfit",
    fontSize: 15,
    color: Colors.GRAY,
  },
  typeText: {
    fontFamily: "outfit",
    fontSize: 15,
    color: Colors.GRAY,
    textTransform: "capitalize",
    marginTop: 2,
  },
});

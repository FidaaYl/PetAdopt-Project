// --- File: components/services/ServiceProviderCard.jsx ---

import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native"; // Use TouchableOpacity and Dimensions
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

const { width } = Dimensions.get("window"); // Get screen width for sizing

// Placeholder image (ensure path is correct)
const placeholderImage = require("../../assets/images/paws.png");

// Helper function to map relative paths to require calls (Keep this logic)
const getLocalImageSource = (imagePathString) => {
  switch (imagePathString) {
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
    default:
      return placeholderImage;
  }
};

const ServiceProviderCard = ({ provider }) => {
  const router = useRouter();

  // Navigation to service details screen
  const handlePress = () => {
    router.push({
      pathname: "/service-details",
      params: { ...provider },
    });
  };

  // Determine status display elements
  const statusAvailable = provider.status === "available";
  const statusColor = statusAvailable ? "#00A36C" : Colors.ERROR || "#EF4444"; // Define Colors.ERROR or use hex
  const statusText = statusAvailable ? "Available" : "Closed";

  return (
    // --- Adopt PetListItem's TouchableOpacity and main style ---
    <TouchableOpacity
      onPress={handlePress}
      style={styles.card} // Use new styles defined below
    >
      {/* Image */}
      <Image
        source={getLocalImageSource(provider.imageUrl)} // Use the helper function
        style={styles.image}
        defaultSource={placeholderImage}
      />

      {/* Details Container */}
      <View style={styles.detailsContainer}>
        {/* Name */}
        <Text style={styles.name} numberOfLines={1}>
          {provider.name || "Service Provider"}
        </Text>

        {/* Bottom Row: Location on Left, Status/Time on Right */}
        <View style={styles.bottomRow}>
          {/* Location */}
          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={14} color={Colors.GRAY} />
            <Text style={styles.locationText} numberOfLines={1}>
              {provider.location || "Unknown"}
            </Text>
          </View>

          {/* Status & Time (Grouped) */}
          <View style={styles.statusTimeContainer}>
            <View style={styles.statusContainer}>
              <View
                style={[styles.statusDot, { backgroundColor: statusColor }]}
              />
              <Text style={[styles.statusText, { color: statusColor }]}>
                {statusText}
              </Text>
            </View>
            {provider.openingTime && (
              <Text style={styles.timeText} numberOfLines={1}>
                {provider.openingTime}
              </Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// --- Styles mimicking PetListItem ---
const styles = StyleSheet.create({
  card: {
    flex: 1, // Necessary for numColumns={2} layout
    minWidth: width * 0.42, // Adjust width percentage as needed
    maxWidth: width * 0.45, // Ensure cards don't get too wide
    margin: 5, // Spacing around card
    backgroundColor: Colors.WHITE, // White background
    borderRadius: 10, // Rounded corners
    shadowColor: "#000", // Shadow like PetListItem
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3, // Android shadow
  },
  image: {
    width: "100%", // Image takes full width of card
    height: 130, // Adjust height as desired
    borderTopLeftRadius: 10, // Match card corner radius
    borderTopRightRadius: 10,
    backgroundColor: Colors.BORDER_LIGHT || "#eee", // Placeholder background
  },
  detailsContainer: {
    padding: 10, // Padding inside the card, below image
  },
  name: {
    fontFamily: "outfit-bold", // Use bold font like PetListItem name
    fontSize: 16, // Adjust size
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
    marginBottom: 8, // Space below name
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between", // Pushes location left, status/time right
    alignItems: "flex-start", // Align items to the top of the row
    marginTop: 5,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1, // Allow location to shrink if status/time is long
    marginRight: 5, // Add spacing between location and status/time
  },
  locationText: {
    fontFamily: "outfit",
    fontSize: 12,
    color: Colors.GRAY,
    marginLeft: 3,
    flexShrink: 1,
  },
  statusTimeContainer: {
    alignItems: "flex-end", // Align status and time to the right
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2, // Space between status and time
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 4,
  },
  statusText: {
    fontFamily: "outfit-medium",
    fontSize: 11,
    textTransform: "capitalize",
  },
  timeText: {
    fontFamily: "outfit",
    fontSize: 10,
    color: Colors.GRAY,
    textAlign: "right",
  },
});

export default ServiceProviderCard;

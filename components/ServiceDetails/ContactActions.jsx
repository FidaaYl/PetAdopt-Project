// --- File: components/ServiceDetails/ContactActions.jsx ---
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
  Alert,
} from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function ContactActions({ provider }) {
  const handleCall = () => {
    if (provider?.phone) {
      // ... (linking logic remains the same) ...
      Linking.openURL(phoneNumber).catch((err) =>
        Alert.alert("Call Error", err.message)
      );
    } else {
      Alert.alert("Call Error", "Phone number not available.");
    }
  };

  return (
    // Adopt OwnerInfo's container style
    <View style={styles.ownerInfoContainer}>
      {/* Only show button if phone exists */}
      {provider?.phone ? (
        <TouchableOpacity onPress={handleCall} style={styles.callButton}>
          <Ionicons name="call" size={20} color={Colors.PRIMARY} />
          <Text style={styles.callButtonText}>Call Now</Text>
        </TouchableOpacity>
      ) : (
        <Text style={styles.noContactText}>Contact info not available</Text>
      )}
      {/* Add other action buttons here if needed (Map, Website?) */}
    </View>
  );
}

// Styles mimicking OwnerInfo container and creating button style
const styles = StyleSheet.create({
  ownerInfoContainer: {
    // Mimic OwnerInfo style
    marginHorizontal: 20, // Horizontal margin
    marginTop: 20, // Space above
    marginBottom: 20, // Space below
    borderWidth: 1, // Border
    borderRadius: 15, // Rounded corners
    borderColor: Colors.BORDER_LIGHT || Colors.PRIMARY, // Use light border or primary border
    backgroundColor: Colors.WHITE, // White background
    padding: 15, // Internal padding
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center", // Center content
    backgroundColor: Colors.LIGHT_PRIMARY, // Use light accent background
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  callButtonText: {
    color: Colors.PRIMARY, // Use primary color for text
    fontFamily: "outfit-bold", // Bold text
    fontSize: 16,
    marginLeft: 10,
  },
  noContactText: {
    fontFamily: "outfit",
    fontSize: 14,
    color: Colors.GRAY,
    textAlign: "center",
    paddingVertical: 10, // Add padding if it's the only thing shown
  },
});

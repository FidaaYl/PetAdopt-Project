// --- File: components/navigation/CustomDrawerContent.jsx ---

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import {
  DrawerContentScrollView,
  DrawerItemList,
} from "@react-navigation/drawer";
import { useAuth } from "@clerk/clerk-expo"; // Import Clerk's useAuth
import { useRouter } from "expo-router"; // Import useRouter for navigation after logout
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../../constants/Colors"; // Adjust path if needed

// Custom component to render drawer content
function CustomDrawerContent(props) {
  const { signOut } = useAuth(); // Get the signOut function from Clerk
  const router = useRouter(); // Get router for navigation

  // Function to handle sign out
  const handleSignOut = async () => {
    try {
      // Close the drawer first (optional, but good UX)
      props.navigation.closeDrawer();
      // Sign the user out using Clerk
      await signOut();
      // Optional: Explicitly navigate to login or home after sign out
      // Clerk might handle redirection automatically depending on config
      // router.replace('/login'); // Example: redirect to login
      console.log("User signed out");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    // SafeAreaView ensures content isn't hidden by notches etc.
    <SafeAreaView style={{ flex: 1 }}>
      {/* Scrollable container for drawer items */}
      <DrawerContentScrollView {...props}>
        {/* Renders the standard drawer items based on _layout.jsx */}
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Custom Logout Button Section at the bottom */}
      <View style={styles.logoutSection}>
        <TouchableOpacity onPress={handleSignOut} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logoutSection: {
    borderTopColor: "#e0e0e0", // Separator line
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 20, // Padding around the button
    paddingBottom: 30, // Extra padding at the bottom
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  logoutText: {
    fontSize: 16,
    fontFamily: "outfit-medium", // Match drawer item font
    marginLeft: 20, // Align text like other drawer items
    color: "#FF3B30", // Red color for logout
  },
});

export default CustomDrawerContent;

// --- File: app/services.jsx ---

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
  Pressable, // Import Pressable for category selection
} from "react-native";
import { Stack } from "expo-router"; // Removed useLocalSearchParams
import Colors from "../constants/Colors";
// --- Import BOTH Card Components ---
import ServiceProviderCard from "../components/services/ServiceProviderCard";
import ServiceCategoryCard from "../components/home/ServiceCategoryCard"; // Circular icon card
// --- ---

// --- Define Category Data (add an 'All' option) ---
const serviceCategories = [
  { key: "all", name: "All", iconName: "apps-outline", color: Colors.GRAY }, // 'All' category
  {
    key: "vet",
    name: "Vets",
    iconName: "medical-outline",
    color: Colors.PASTEL_GREEN || Colors.ACCENT_GREEN,
  },
  {
    key: "store",
    name: "Stores",
    iconName: "cart-outline",
    color: Colors.LIGHT_PERIWINKLE_BLUE || Colors.SECONDARY_CYAN_LIGHT,
  },
  {
    key: "spa",
    name: "Spas",
    iconName: "sparkles-outline",
    color: Colors.LIGHT_PINK || Colors.ACCENT_PINK,
  },
  {
    key: "nanny",
    name: "Sitters",
    iconName: "walk-outline",
    color: Colors.SOFT_BEIGE || Colors.PRIMARY_ORANGE_LIGHT,
  },
  {
    key: "training",
    name: "Training",
    iconName: "school-outline",
    color: Colors.PASTEL_GREEN || Colors.ACCENT_GREEN,
  },
];
// --- ---

// --- Keeping your original Dummy Provider Data ---
const dummyProviders = [
  {
    id: "1",
    name: "Happy Paws Clinic",
    serviceType: "vet",
    location: "Downtown",
    imageUrl: "../assets/images/VetPet.jpg",
    status: "available",
    openingTime: "9am - 6pm",
    description: "Friendly neighborhood vet clinic...",
    phone: "555-1234",
  },
  {
    id: "2",
    name: "The Groom Room",
    serviceType: "spa",
    location: "Uptown",
    imageUrl: "../assets/images/SpaPet.jpg",
    status: "closed",
    openingTime: "10am - 4pm (Mon-Fri)",
    description: "Pamper your pet...",
    phone: "555-5678",
  },
  {
    id: "3",
    name: "Pet Paradise Store",
    serviceType: "store",
    location: "Midtown",
    imageUrl: "../assets/images/StorePet.png",
    status: "available",
    openingTime: "8am - 9pm",
    description: "Your one-stop shop...",
    phone: "555-1122",
  },
  {
    id: "4",
    name: "Walk & Wag Sitters",
    serviceType: "nanny",
    location: "Suburbia",
    imageUrl: "../assets/images/Petsitter.jpg",
    status: "available",
    openingTime: "By Appointment",
    description: "Experienced and loving...",
    phone: "555-3344",
  },
  {
    id: "5",
    name: "Central Vet Hospital",
    serviceType: "vet",
    location: "Midtown",
    imageUrl: "../assets/images/CentralVet.png",
    status: "available",
    openingTime: "By Appointment",
    description: "Experienced and loving...",
    phone: "555-3344",
  },
  {
    id: "6",
    name: "Posh Paws Spa",
    serviceType: "spa",
    location: "Downtown",
    imageUrl: "../assets/images/Spa.jpg",
    status: "available",
    openingTime: "By Appointment",
    description: "Experienced and loving...",
    phone: "555-3344",
  },
];
// --- ---

export default function ServicesScreen() {
  // --- State for selected category ---
  const [selectedCategory, setSelectedCategory] = useState("all"); // Default to 'all'
  // --- ---
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredProviders, setFilteredProviders] = useState([]);

  // Function to fetch/refresh data
  const fetchData = () => {
    setLoading(true);
    console.log("Fetching/Refreshing Services...");
    setTimeout(() => {
      setProviders(dummyProviders);
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    fetchData(); // Fetch data on initial load
  }, []); // Empty dependency array - run only once

  useEffect(() => {
    // Filter data based on selected category
    console.log("Filtering for:", selectedCategory); // Log selected category
    if (selectedCategory === "all") {
      setFilteredProviders(providers); // Show all
    } else {
      setFilteredProviders(
        providers.filter((p) => p.serviceType === selectedCategory)
      );
    }
  }, [providers, selectedCategory]); // Re-filter when providers list or selected category changes

  // --- Handler for category selection ---
  const handleCategoryPress = (categoryKey) => {
    setSelectedCategory(categoryKey);
  };
  // --- ---

  // --- Render Function for Category Icons ---
  const renderCategoryItem = ({ item }) => (
    <ServiceCategoryCard
      item={item}
      onPress={handleCategoryPress} // Pass handler
      isSelected={selectedCategory === item.key} // Pass selection state
    />
  );
  // --- ---

  return (
    <SafeAreaView style={styles.container}>
      {/* Set a static title now */}
      <Stack.Screen options={{ title: "Pet Services" }} />

      {/* --- START: Category Icons Section --- */}
      <View style={styles.categorySection}>
        <FlatList
          data={serviceCategories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item.key}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryListContainer}
        />
      </View>
      {/* --- END: Category Icons Section --- */}

      {/* Loading Indicator OR Provider List */}
      {loading && providers.length === 0 ? ( // Show loader only on initial load
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
        </View>
      ) : (
        <FlatList
          data={filteredProviders} // Use filtered list
          numColumns={2}
          refreshControl={
            // Use loading state for refreshing indicator
            <RefreshControl
              refreshing={loading}
              onRefresh={fetchData}
              tintColor={Colors.PRIMARY}
            />
          }
          contentContainerStyle={styles.providerListContainer}
          columnWrapperStyle={styles.columnWrapper}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {loading ? "Loading..." : "No services found."}
              </Text>
            </View>
          }
          // Render the PROVIDER card (PetListItem style)
          renderItem={({ item }) => <ServiceProviderCard provider={item} />}
          keyExtractor={(item) => item.id}
        />
      )}
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BACKGROUND_LIGHT || "#F9FAFB",
  },
  categorySection: {
    paddingVertical: 10, // Add padding around category list
    backgroundColor: Colors.WHITE, // Optional: give category section a background
    borderBottomWidth: 1, // Optional: separator line
    borderBottomColor: Colors.BORDER_LIGHT || "#eee",
  },
  categoryListContainer: {
    paddingHorizontal: 15, // Padding for category icons
  },
  loadingContainer: {
    // Centered loading indicator for initial load
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  providerListContainer: {
    // Renamed from listContentContainer
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexGrow: 1,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  emptyContainer: {
    flex: 1, // Ensure empty message can be centered
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50, // Add some space from top
  },
  emptyText: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
  },
});

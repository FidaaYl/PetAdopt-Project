import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  Pressable,
} from "react-native";
import React from "react";
import { Link } from "expo-router";
import Header from "../../components/home/Header";
import Slider from "../../components/home/Slider";
import SearchBar from "../../components/home/SearchBar";
import RecentlyAddedPets from "../../components/home/RecentlyAddedPets"; // Keep this
import Colors from "../../constants/Colors";
// --- REMOVE Category Card import ---
// import ServiceCategoryCard from "../../components/home/ServiceCategoryCard";
// --- ADD PROVIDER Card import ---
import ServiceProviderCard from "../../components/services/ServiceProviderCard"; // Adjust path if needed

// --- Define Dummy Provider Data (ensure imageUrl uses relative paths for the card's helper) ---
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
  // Add more if needed, slice(0, 4) will only take the first four
];
// --- ---

export default function Home() {
  // --- Remove serviceCategories data array ---
  // const serviceCategories = [ ... ]; // DELETE THIS

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <Header />
      <SearchBar />
      <Slider />

      {/* === REMOVED Pet Service Categories Section === */}
      {/*
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <Link href="/services" asChild>
          <Pressable>
            <Text style={styles.viewAll}>See more</Text>
          </Pressable>
        </Link>
      </View>
      <FlatList
        data={serviceCategories}
        renderItem={({ item }) => <ServiceCategoryCard item={item} />}
        keyExtractor={(item) => item.key}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryListContainer}
      />
      */}
      {/* === END REMOVED Section === */}

      {/* === START: Featured Services Section === */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Services</Text>
        {/* Link still goes to the main /services screen */}
        <Link href="/services" asChild>
          <Pressable>
            <Text style={styles.viewAll}>See more</Text>
          </Pressable>
        </Link>
      </View>

      {/* Horizontal FlatList for Service Provider Cards */}
      <FlatList
        data={dummyProviders.slice(0, 4)} // Show only the first 4 providers
        renderItem={({ item }) => (
          // Wrap card in a View and add marginRight for spacing
          <View style={{ width: 180, marginRight: 15 }}>
            
            {/* Adjust width and margin */}
            <ServiceProviderCard provider={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        horizontal={true} // Make it scroll horizontally
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalListContainer} // Style the list container
      />
      {/* === END: Featured Services Section === */}

      {/* Render Recently Added Pets */}
      <RecentlyAddedPets />
    </ScrollView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.BACKGROUND_LIGHT || "#F9FAFB",
  },
  contentContainer: {
    // Keep overall padding
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 15,
    // Padding handled by contentContainer, remove if it was here
  },
  sectionTitle: {
    fontFamily: "outfit-bold",
    fontSize: 18,
    color: Colors.DARK_GRAY || "#374151",
  },
  viewAll: {
    fontFamily: "outfit-medium",
    fontSize: 14,
    color: Colors.PRIMARY || Colors.PRIMARY_ORANGE || "#F97316",
  },
  // Removed categoryListContainer
  // Add style for the horizontal provider list container
  horizontalListContainer: {
    paddingLeft: 0, // List starts at edge of container padding
    paddingRight: 5, // Padding after the last effective item (due to marginRight)
    paddingVertical: 5,
  },
});
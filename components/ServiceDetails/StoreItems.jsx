// --- File: components/ServiceDetails/StoreItems.jsx ---

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
} from "react-native";
import Colors from "../../constants/Colors"; // Adjust path if needed

const { width } = Dimensions.get("window");

// Dummy data for placeholder store items (replace with actual data fetching later)
const dummyStoreItems = [
  {
    id: "storeitem-001",
    name: "NutriPaws Salmon Kibble (15lb)",
    price: "$45.99",
    imageUrl:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkKr_unCKRZA9CvAC-xVF0vUT5Ep0aRVbf9g&s",
  },
  {
    id: "storeitem-002",
    name: "Feather Wand Teaser Toy",
    price: "$8.50",
    imageUrl:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGpPVzDoB33_c8UqoUnkPFdRFN8ojP_awQBg&s",
  },
  {
    id: "storeitem-003",
    name: "Reflective Nylon Leash (6ft)",
    price: "$19.99",
    imageUrl:
      "https://m.media-amazon.com/images/I/81CFPcAV3rL._AC_UF1000,1000_QL80_.jpg",
  },
  {
    id: "storeitem-004",
    name: "Tropical Fish Flakes (2.2oz)",
    price: "$9.75",
    imageUrl: "https://m.media-amazon.com/images/I/71Lx1yx-e4L.jpg",
  },
  {
    id: "storeitem-005",
    name: "Durable Rubber Chew Bone",
    price: "$14.50",
    imageUrl:
      "https://m.media-amazon.com/images/I/51q2h1w1YeL._AC_UF894,1000_QL80_.jpg",
  },
];

// Component to render a single store item card
const StoreItemCard = ({ item }) => (
  <View style={styles.itemCard}>
    <Image
      source={{ uri: item.imageUrl }}
      style={styles.itemImage}
      resizeMode="cover"
    />
    <View style={styles.itemDetails}>
      <Text style={styles.itemName} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.itemPrice}>{item.price}</Text>
    </View>
  </View>
);

// Main component for the section
export default function StoreItems({ providerId }) {
  // Accept providerId to fetch items later

  // TODO: Fetch actual items based on providerId from backend/Firestore

  const itemsToDisplay = dummyStoreItems; // Use dummy data for now

  // Don't render anything if there are no items
  if (!itemsToDisplay || itemsToDisplay.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Section Title */}
      <Text style={styles.sectionTitle}>Products Available</Text>

      {/* Horizontal List of Items */}
      <FlatList
        data={itemsToDisplay}
        renderItem={({ item }) => <StoreItemCard item={item} />}
        keyExtractor={(item) => item.id}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    marginTop: 20, // Space above the section
    // Removed horizontal margin, apply padding instead if needed
  },
  sectionTitle: {
    fontFamily: "outfit-bold",
    fontSize: 20,
    marginBottom: 15,
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
    paddingHorizontal: 20, // Add padding to title to align with other sections
  },
  listContainer: {
    paddingHorizontal: 15, // Start padding for first item
    paddingBottom: 10, // Padding below list
  },
  itemCard: {
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    width: 150, // Fixed width for horizontal cards
    marginRight: 15, // Space between cards
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#999",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: Colors.BORDER_LIGHT || "#eee",
  },
  itemImage: {
    width: "100%",
    height: 100, // Height for item image
    backgroundColor: Colors.BORDER_LIGHT || "#eee",
  },
  itemDetails: {
    padding: 10,
  },
  itemName: {
    fontFamily: "outfit-medium",
    fontSize: 14,
    color: Colors.TEXT_PRIMARY || Colors.DARK_GRAY,
    marginBottom: 4,
    minHeight: 34, // Ensure space for two lines
  },
  itemPrice: {
    fontFamily: "outfit-bold",
    fontSize: 14,
    color: Colors.PRIMARY, // Use primary color for price
  },
});

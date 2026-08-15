// --- File: app/pets/index.jsx (or app/pets.jsx) ---

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList, // Keep for both lists
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
  TouchableOpacity, // For category selection
} from "react-native";
import { Stack } from "expo-router";
import { collection, getDocs, query, orderBy, where } from "firebase/firestore"; // Add where
import { db } from "../../config/FirebaseConfig";
import Colors from "../../constants/Colors";
import PetListItem from "../../components/home/PetListItem"; // Your main Pet list item component
// --- Import the Category Card Component ---
import ServiceCategoryCard from "../../components/home/ServiceCategoryCard"; // Circular icon card

// Placeholder image for PetListItem
const placeholderImage = require("../../assets/images/paws.png");

export default function AllPetsScreen() {
  const [pets, setPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryList, setCategoryList] = useState([]);
  // --- State for selected category ---
  const [selectedCategory, setSelectedCategory] = useState("all"); // Default to 'all'

  const fetchCategories = useCallback(async () => {
    setLoadingCategories(true);
    // --- Initialize 'All' category ---
    const categories = [
      { key: "all", name: "All", iconName: "apps-outline", color: Colors.GRAY },
    ];
    try {
      const snapshot = await getDocs(collection(db, "Category"));
      snapshot.forEach((doc) => {
        const data = doc.data();
        // --- Map Firestore fields correctly to the object structure needed by ServiceCategoryCard ---
        categories.push({
          key: data.name || doc.id, // Use lowercase name as key, fallback to doc ID
          name: data.name || "Unnamed", // Use name field for display label
          // --- Use 'imageUrl' field from Firestore for the 'iconName' prop ---
          iconName: data.imageUrl,
          // --- ---
          color: data.color || Colors.SOFT_BEIGE || "#F5E8DD", // Use stored color or a default pastel
        });
        // --- ---
      });
      setCategoryList(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  // --- Fetch Pets (filtered by selectedCategory) ---
  const fetchPets = useCallback(async () => {
    setLoadingPets(true);
    setPets([]);
    try {
      const petsRef = collection(db, "Pets");
      let q;
      // --- Apply category filter if not 'all' ---
      if (selectedCategory === "all") {
        q = query(petsRef, orderBy("createdAt", "desc"));
      } else {
        // Assuming your pet documents have a 'category' field matching the category name/key
        q = query(
          petsRef,
          where("category", "==", selectedCategory),
          orderBy("createdAt", "desc")
        );
      }
      // --- ---
      const snapshot = await getDocs(q);
      const petsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPets(petsData);
    } catch (error) {
      console.error(
        `Error fetching pets for category ${selectedCategory}:`,
        error
      );
    } finally {
      setLoadingPets(false);
    }
  }, [selectedCategory]); // Re-fetch pets when selectedCategory changes

  // Fetch categories on initial mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Fetch pets initially and whenever selectedCategory changes
  useEffect(() => {
    fetchPets();
  }, [fetchPets]); // Depends on the memoized fetchPets which depends on selectedCategory

  // --- Category selection handler ---
  const handleCategoryPress = (categoryKey) => {
    console.log("Selected Category:", categoryKey);
    setSelectedCategory(categoryKey); // Update state, triggers fetchPets effect
  };
  // --- ---

  // --- Render Category Icons ---
  const renderCategoryItem = ({ item }) => (
    <ServiceCategoryCard
      item={item}
      onPress={handleCategoryPress}
      isSelected={selectedCategory === item.key} // Highlight selected
    />
  );
  // --- ---

  // --- Render Pet Items ---
  const renderPetItem = ({ item }) => (
    <PetListItem
      pet={item}
      // onUpdateFavorites={handleUpdateFavorites} // Pass if needed
    />
  );
  // --- ---

  // Combine loading states
  const isLoading = loadingCategories || loadingPets;

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: "All Pets" }} />

      {/* --- Category FlatList Section --- */}
      <View style={styles.categorySection}>
        {loadingCategories ? (
          <ActivityIndicator
            size="small"
            color={Colors.PRIMARY}
            style={{ paddingVertical: 20 }}
          />
        ) : (
          <FlatList
            data={categoryList}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.key}
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryListContainer}
          />
        )}
      </View>
      {/* --- End Category Section --- */}

      {/* Pet List FlatList */}
      <FlatList
        data={pets}
        numColumns={2}
        refreshControl={
          // Allow refresh, use combined loading state
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchPets}
            tintColor={Colors.PRIMARY}
          />
        }
        contentContainerStyle={styles.petListContainer}
        columnWrapperStyle={styles.columnWrapper}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {/* Show loading only if categories are also loading OR no pets found */}
              {isLoading
                ? "Loading Pets..."
                : `No pets found for '${selectedCategory}' category.`}
            </Text>
          </View>
        }
        renderItem={renderPetItem} // Use PetListItem
        keyExtractor={(item) => item.id}
        // Add extraData prop to help FlatList re-render on selection change if needed
        extraData={selectedCategory}
      />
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
    // Styles for the category list area
    paddingVertical: 5,
    backgroundColor: Colors.WHITE, // White background for categories
    borderBottomWidth: 1,
    borderBottomColor: Colors.BORDER_LIGHT || "#eee",
    marginBottom: 5, // Space between categories and pet list
  },
  categoryListContainer: {
    // Padding for the horizontal category icons
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  petListContainer: {
    // Padding for the pet grid
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 20, // Add bottom padding
    flexGrow: 1,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
    paddingHorizontal: 20, // Allow text wrapping
  },
  emptyText: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
    textAlign: "center",
  },
  loadingContainer: {
    // Centered loading (can be used if needed)
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

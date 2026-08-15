import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  Text, // Import Text
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PetCard from "./PetCard"; // Assuming PetCard.jsx is now back to its original state
import Colors from "../../constants/Colors";
import { useUser, SignIn, useClerk } from "@clerk/clerk-expo";
import Shared from "../../Shared/Shared";

import { useRouter } from "expo-router";
import { useTranslation } from 'react-i18next';

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function PetCardList({ petList, onRefresh, refreshData }) {
  const { t } = useTranslation();
  const { user, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [favPets, setFavPets] = useState([]);
  const [availablePets, setAvailablePets] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      getFavoritesAndFilterPets();
    } else {
      setAvailablePets(petList || []);
      setCurrentIndex(0);
      setFavPets([]);
    }
  }, [user, petList, isSignedIn]);

  const getFavoritesAndFilterPets = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const result = await Shared.GetFavList(user);
      const favorites = result?.favorites
        ? new Set(result.favorites)
        : new Set();
      setFavPets(Array.from(favorites));

      const currentPetList = petList || [];
      const available = currentPetList.filter(
        (pet) => pet?.id && !favorites.has(pet.id)
      );
      setAvailablePets(available);
      setCurrentIndex(0);
    } catch (error) {
      console.error("Error fetching data:", error);
      // Optionally set availablePets to currentPetList here as a fallback
      const currentPetList = petList || [];
      setAvailablePets(currentPetList);
      setCurrentIndex(0);
    } finally {
      setIsLoading(false);
    }
  };

  const addToFavorites = async (pet) => {
    if (!user || !pet?.id) return;
    if (!favPets.includes(pet.id)) {
      const updatedFavs = [...favPets, pet.id];
       try {
          await Shared.UpdateFav(user, updatedFavs);
          setFavPets(updatedFavs);
          // Note: We don't remove from availablePets here, just track favs
      } catch(error) {
          console.error("Failed to update favorites:", error);
          // Consider reverting favPets state or showing an error message
      }
    }
  };

  const handleLikeButton = () => {
    if (!isSignedIn) {
      // This alert might not be reachable if !isSignedIn shows the login prompt
      alert("Please sign in to like pets!");
      return;
    }
    const currentPet = availablePets[currentIndex];
    if (currentPet) {
      addToFavorites(currentPet); // Mark as favorite
      handleNextButton(); // Move to the next pet after liking
    }
  };

  const handleNextButton = () => {
    // Check if there *is* a next pet before incrementing past the end
    if (currentIndex < availablePets.length -1) {
        setCurrentIndex((prevIndex) => prevIndex + 1);
    } else {
        // Optionally handle reaching the end after clicking next (e.g., show empty state directly)
         setCurrentIndex((prevIndex) => prevIndex + 1); // Go one past the end to trigger empty state
    }
  };


  const handlePreviousButton = () => {
    setCurrentIndex((prevIndex) => Math.max(0, prevIndex - 1));
  };

  const renderCard = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
          {/* FIX: Add empty fragment if there was potential whitespace */}
          {}
          <Text style={styles.loadingText}>{t('loadingPets')}</Text>
        </View>
      );
    }
    if (!isSignedIn) {
      return (
        <View style={styles.notSignedInContainer}>
          <Text style={styles.notSignedInText}>
            {t('discoverLoginPrompt')}
          </Text>
           {/* FIX: Add empty fragment if there was potential whitespace */}
           {}
          <Pressable
            onPress={() => router.push("/login")} // Ensure '/login' route exists
            style={styles.loginButton}
          >
            <Text style={styles.loginButtonText}>{t('logIn')}</Text>
          </Pressable>
        </View>
      );
    }

    if (currentIndex >= availablePets.length) {
       // Ensure availablePets is an array before checking length
       if (!Array.isArray(availablePets)) {
           console.error("availablePets is not an array!", availablePets);
           // Render loading or error state might be better here
           return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.PRIMARY} /></View>;
       }

      return (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>{t('discoverNoMorePets')}</Text>
           {/* FIX: Add empty fragment if there was potential whitespace */}
           {}
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => {
               setIsLoading(true); // Show loading indicator during refresh
               setCurrentIndex(0); // Reset index optimistically
               // Call the passed-in refresh function if it exists
               if (onRefresh) {
                   onRefresh(); // This should trigger fetching new petList and update state via props
               } else {
                  getFavoritesAndFilterPets(); // Fallback to refetching favorites/filtering existing list
               }
            }}
            disabled={isLoading} // Disable button while loading
          >
            <Ionicons name="refresh" size={24} color={Colors.WHITE} />
             {/* FIX: Add empty fragment if there was potential whitespace */}
             {}
            <Text style={styles.refreshButtonText}>{t('discoverRefreshButton')}</Text>
          </TouchableOpacity>
        </View>
      );
    }

    // Ensure availablePets is an array and has the current index
    if (!Array.isArray(availablePets) || !availablePets[currentIndex]) {
        console.error("Error: Trying to access invalid index or non-array availablePets", currentIndex, availablePets);
        // Render loading or error state
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.PRIMARY} /></View>;
    }

    const currentPet = availablePets[currentIndex];
    // Ensure currentPet is valid before rendering PetCard
    if (!currentPet || typeof currentPet !== 'object') {
        console.error("Error: Invalid pet data at index", currentIndex, currentPet);
        // Skip this item or render an error placeholder
        handleNextButton(); // Try moving to the next one
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.PRIMARY} /></View>;
    }

    return (
      // FIX: Ensure no whitespace directly inside this parent View
      <PetCard pet={currentPet} isFavorite={favPets.includes(currentPet.id)} />
    );
  };

  // Determine if buttons should be shown
  const showButtons = isSignedIn && Array.isArray(availablePets) && availablePets.length > 0 && currentIndex < availablePets.length;


  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* FIX: Ensure no leading/trailing whitespace around renderCard() result */}
        {renderCard()}
      </View>

      {/* FIX: Ensure no leading/trailing whitespace around this conditional block */}
      {showButtons && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.navButton,
              currentIndex === 0 && styles.disabledButton,
            ]}
            onPress={handlePreviousButton}
            disabled={currentIndex === 0}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={currentIndex === 0 ? Colors.GRAY : Colors.PRIMARY}
            />
          </TouchableOpacity>
            {/* FIX: Add empty fragment if there was potential whitespace */}
            {}
          <TouchableOpacity
            style={styles.likeButton}
            onPress={handleLikeButton}
          >
            <Ionicons name="heart" size={32} color={Colors.RED} />
          </TouchableOpacity>
            {/* FIX: Add empty fragment if there was potential whitespace */}
            {}
          <TouchableOpacity
             style={[styles.navButton, currentIndex >= availablePets.length - 1 && styles.disabledButton]} // Also disable next at the end
             onPress={handleNextButton}
             disabled={currentIndex >= availablePets.length - 1} // Disable when on the last item
             >
            <Ionicons name="arrow-forward" size={24} color={currentIndex >= availablePets.length - 1 ? Colors.GRAY : Colors.PRIMARY} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// --- Styles remain the same ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between", // Ensure space is managed well
    paddingBottom: 10, // Added padding at bottom
  },
  cardContainer: {
    flex: 1, // Take available space
    alignItems: "center",
    justifyContent: "center", // Center card vertically and horizontally
    width: "100%",
    paddingHorizontal: 10, // Padding for card spacing from edges
    // Removed fixed height, let it grow/shrink
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around", // Distribute buttons evenly
    alignItems: 'center', // Align buttons vertically
    width: "100%",
    paddingVertical: 10, // Vertical padding
    paddingHorizontal: 30, // Horizontal padding
    // Removed fixed height, let it size naturally
    minHeight: 80, // Ensure minimum height for touch targets
  },
  navButton: {
    width: 50,
    height: 50,
    backgroundColor: Colors.WHITE,
    borderRadius: 25, // Make it circular
    justifyContent: "center",
    alignItems: "center",
    // Consistent shadow for all platforms
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 4, // Android shadow
  },
  likeButton: {
    width: 65,
    height: 65,
    backgroundColor: Colors.WHITE,
    borderRadius: 35, // Make it circular
    justifyContent: "center",
    alignItems: "center",
    // Consistent shadow for all platforms
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2.5,
    elevation: 5, // Android shadow
  },
  disabledButton: {
      opacity: 0.5, // Visual feedback for disabled state
      // backgroundColor: Colors.LIGHT_GRAY, // Optional: change background too
  },
  emptyStateContainer: {
    flex: 1, // Take up available space
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    width: '100%', // Ensure it uses full width
  },
  emptyStateText: {
    fontFamily: "outfit-medium",
    fontSize: 22,
    color: Colors.GRAY,
    marginBottom: 20,
    textAlign: 'center', // Center text
  },
  refreshButton: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  refreshButtonText: {
    fontFamily: "outfit-medium",
    fontSize: 16,
    color: Colors.WHITE,
    marginLeft: 10, // Space between icon and text
  },
  loadingContainer: {
    flex: 1, // Take up available space
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
  },
  notSignedInContainer: {
    flex: 1, // Take up available space
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  notSignedInText: {
    fontFamily: "outfit-medium",
    fontSize: 22,
    marginBottom: 20,
    textAlign: "center",
    color: Colors.DARK_GRAY, // Use a defined color
  },
  loginButton: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    minWidth: "60%", // Ensure minimum width
    alignItems: "center",
  },
  loginButtonText: {
    fontFamily: "outfit-medium",
    fontSize: 18,
    color: Colors.WHITE,
  },
});

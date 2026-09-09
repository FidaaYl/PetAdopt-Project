import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import PetCard from "./PetCard";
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
      const available = currentPetList.filter((pet) => pet?.id && !favorites.has(pet.id));
      setAvailablePets(available);
      setCurrentIndex(0);
    } catch (error) {
      console.error("Error fetching data:", error);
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
      } catch(error) {
          console.error("Failed to update favorites:", error);
      }
    }
  };

  const handleLikeButton = () => {
    if (!isSignedIn) {
      alert("Please sign in to like pets!");
      return;
    }
    const currentPet = availablePets[currentIndex];
    if (currentPet) {
      addToFavorites(currentPet);
      setCurrentIndex((prevIndex) => prevIndex + 1);
    }
  };

  const handleNextButton = () => {
    setCurrentIndex((prevIndex) => prevIndex + 1);
  };

  const handlePreviousButton = () => {
    setCurrentIndex((prevIndex) => Math.max(0, prevIndex - 1));
  };

  const renderCard = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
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
          <Pressable
            onPress={() => router.push("/login")}
            style={styles.loginButton}
          >
            <Text style={styles.loginButtonText}>{t('logIn')}</Text>
          </Pressable>
        </View>
      );
    }

    if (currentIndex >= availablePets.length) {
      return (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>{t('discoverNoMorePets')}</Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => {
              setCurrentIndex(0);
              onRefresh && onRefresh();
            }}
          >
            <Ionicons name="refresh" size={24} color={Colors.WHITE} />
            <Text style={styles.refreshButtonText}>{t('discoverRefreshButton')}</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const currentPet = availablePets[currentIndex];
    return (
      <PetCard pet={currentPet} isFavorite={favPets.includes(currentPet.id)} />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>{renderCard()}</View>

      {isSignedIn && availablePets.length > 0 && currentIndex < availablePets.length && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.navButton, currentIndex === 0 && styles.disabledButton]}
            onPress={handlePreviousButton}
            disabled={currentIndex === 0}
          >
            <Ionicons
              name="arrow-back"
              size={26}
              color={currentIndex === 0 ? Colors.GRAY : Colors.PRIMARY}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.likeButton}
            onPress={handleLikeButton}
          >
            <Ionicons name="heart" size={36} color={Colors.RED} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.navButton} onPress={handleNextButton}>
            <Ionicons name="arrow-forward" size={26} color={Colors.PRIMARY} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 15,
  },
  cardContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: 5, // Reduced since card now takes 90% width
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between", // Changed to space-between for even distribution
    alignItems: 'center',
    width: "85%", // Slightly reduced width for better proportion
    paddingVertical: 12,
    paddingHorizontal: 20,
    height: 85,
  },
  navButton: {
    width: 55,
    height: 55,
    backgroundColor: Colors.WHITE,
    borderRadius: 27.5,
    justifyContent: "center",
    alignItems: "center",
    // Enhanced shadow for better visual depth
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 6,
  },
  likeButton: {
    width: 70,
    height: 70,
    backgroundColor: Colors.WHITE,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    // Enhanced shadow for the main button
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8,
  },
  disabledButton: {
      opacity: 0.4,
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    width: '100%',
  },
  emptyStateText: {
    fontFamily: "outfit-medium",
    fontSize: 22,
    color: Colors.GRAY,
    marginBottom: 20,
    textAlign: 'center',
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
    marginLeft: 10,
  },
  loadingContainer: {
    flex: 1,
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
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  notSignedInText: {
    fontFamily: "outfit-medium",
    fontSize: 22,
    marginBottom: 20,
    textAlign: "center",
    color: Colors.DARK_GRAY,
  },
  loginButton: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    minWidth: "60%",
    alignItems: "center",
  },
  loginButtonText: {
    fontFamily: "outfit-medium",
    fontSize: 18,
    color: Colors.WHITE,
  },
});
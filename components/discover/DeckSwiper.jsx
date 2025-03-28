import React, { useState, useRef, useEffect } from "react";
import { View, Animated, PanResponder, StyleSheet, Dimensions, Text, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import SwipeablePetCard from "./SwipeablePetCard";
import Colors from "../../constants/Colors";
import { useUser } from "@clerk/clerk-expo";
import Shared from "../../Shared/Shared";
import { useRouter } from "expo-router";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

export default function DeckSwiper({ petList, onRefresh, refreshData }) {
  const { isSignedIn, user } = useUser();
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipedPets, setSwipedPets] = useState([]);
  const [favPets, setFavPets] = useState([]);
  const [seenPets, setSeenPets] = useState(new Set());
  const position = useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ["-10deg", "0deg", "10deg"],
    extrapolate: "clamp",
  });
  const likeOpacity = position.x.interpolate({
    inputRange: [0, SCREEN_WIDTH / 4],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const nopeOpacity = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 4, 0],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });
  const nextCardScale = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: [1, 0.9, 1],
    extrapolate: "clamp",
  });

  useEffect(() => {
    // Reset position when petList changes
    resetPosition();
    
    // Only get favorites if user is signed in
    if (isSignedIn && user) {
      getFavorites();
    }
  }, [isSignedIn, user, petList]);

  const getFavorites = async () => {
    try {
      const result = await Shared.GetFavList(user);
      setFavPets(result?.favorites || []);
    } catch (error) {
      console.error("Error fetching favorites:", error);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onPanResponderMove: (evt, gestureState) => {
        position.setValue({ x: gestureState.dx, y: gestureState.dy });
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dx > SWIPE_THRESHOLD) {
          swipeRight();
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
          swipeLeft();
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 5,
      useNativeDriver: false,
    }).start();
  };

  const promptLogin = () => {
    Alert.alert(
      "Login Required",
      "You need to log in to like pets and add them to your favorites.",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: resetPosition
        },
        {
          text: "Log In",
          onPress: () => {
            resetPosition();
            router.push("/login");
          }
        }
      ]
    );
  };

  const swipeRight = async () => {
    if (!isSignedIn || !user) {
      promptLogin();
      return;
    }

    // Make sure we're not out of bounds
    if (currentIndex >= petList.length) {
      console.log("No more pets to swipe");
      return;
    }

    const currentPet = petList[currentIndex];
    if (currentPet) {
      // Store the pet to be added to favorites after the swipe animation
      const petToAdd = { ...currentPet };
      
      // Mark as seen
      const newSeenPets = new Set(seenPets);
      newSeenPets.add(currentPet.id);
      setSeenPets(newSeenPets);
      
      // Complete the swipe animation and add to favorites after animation
      handleSwipeComplete("right", petToAdd);
    }
  };

  const swipeLeft = () => {
    // Make sure we're not out of bounds
    if (currentIndex >= petList.length) {
      console.log("No more pets to swipe");
      return;
    }

    const currentPet = petList[currentIndex];
    if (currentPet) {
      // Mark as seen
      const newSeenPets = new Set(seenPets);
      newSeenPets.add(currentPet.id);
      setSeenPets(newSeenPets);
    }
    
    handleSwipeComplete("left");
  };

  const addToFavorites = async (pet) => {
    if (!pet || !pet.id) {
      console.log("Invalid pet data, cannot add to favorites");
      return;
    }
    
    try {
      // Always fetch the latest favorites from Firestore to ensure we have the most current data
      const result = await Shared.GetFavList(user);
      const currentFavs = result?.favorites || [];
      
      // Check if already in favorites to prevent duplicates
      if (!currentFavs.includes(pet.id)) {
        const updatedFavs = [...currentFavs, pet.id];
        await Shared.UpdateFav(user, updatedFavs);
        setFavPets(updatedFavs);
        console.log(`Added pet ${pet.id} to favorites`);
      } else {
        console.log(`Pet ${pet.id} already in favorites`);
      }
    } catch (error) {
      console.error("Error adding to favorites:", error);
    }
  };

  const handleSwipeComplete = (direction, petToAdd = null) => {
    const x = direction === "right" ? SCREEN_WIDTH + 100 : -SCREEN_WIDTH - 100;
    Animated.timing(position, {
      toValue: { x, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(async () => {
      // If this is a right swipe and we have a pet to add to favorites
      if (direction === "right" && petToAdd && isSignedIn && user) {
        await addToFavorites(petToAdd);
      }
      
      const swipedPet = petList[currentIndex];
      setSwipedPets([...swipedPets, { 
        pet: swipedPet, 
        direction 
      }]);
      
      // Move to next unseen pet
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      
      // Reset position for the next card
      position.setValue({ x: 0, y: 0 });
    });
  };

  const handleUndo = async () => {
    if (swipedPets.length === 0) return;
    
    const lastSwipe = swipedPets[swipedPets.length - 1];
    
    // Remove from seen pets
    const newSeenPets = new Set(seenPets);
    if (lastSwipe.pet && lastSwipe.pet.id) {
      newSeenPets.delete(lastSwipe.pet.id);
      setSeenPets(newSeenPets);
    }
    
    // If the last swipe was a right/like, remove from favorites
    if (lastSwipe.direction === "right" && lastSwipe.pet && lastSwipe.pet.id && isSignedIn && user) {
      try {
        // Fetch the latest favorites list from Firestore
        const result = await Shared.GetFavList(user);
        const currentFavs = result?.favorites || [];
        
        // Remove the pet ID from favorites
        const updatedFavs = currentFavs.filter(id => id !== lastSwipe.pet.id);
        await Shared.UpdateFav(user, updatedFavs);
        setFavPets(updatedFavs);
        console.log(`Removed pet ${lastSwipe.pet.id} from favorites`);
      } catch (error) {
        console.error("Error removing from favorites:", error);
      }
    }
    
    // Go back to previous card
    setCurrentIndex(currentIndex - 1);
    setSwipedPets(swipedPets.slice(0, -1));
  };

  const handleLikeButton = () => {
    if (currentIndex < petList.length) {
      swipeRight();
    }
  };

  const handleNopeButton = () => {
    if (currentIndex < petList.length) {
      swipeLeft();
    }
  };

  const renderCards = () => {
    if (currentIndex >= petList.length) {
      return (
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>No more pets available!</Text>
          <TouchableOpacity 
            style={styles.refreshButton} 
            onPress={() => {
              setCurrentIndex(0);
              setSwipedPets([]);
              setSeenPets(new Set());
              onRefresh && onRefresh();
            }}
          >
            <Ionicons name="refresh" size={24} color={Colors.WHITE} />
            <Text style={styles.refreshButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return petList.map((pet, index) => {
      if (index < currentIndex) return null;

      if (index === currentIndex) {
        return (
          <SwipeablePetCard
            key={pet.id || index}
            pet={pet}
            position={null}
            rotate={rotate}
            scale={1}
            likeOpacity={likeOpacity}
            nopeOpacity={nopeOpacity}
          />
        );
      }

      if (index === currentIndex + 1) {
        return (
          <Animated.View
            key={pet.id || index}
            style={[styles.nextCardStyle, { transform: [{ scale: nextCardScale }] }]}
          >
            <SwipeablePetCard 
              pet={pet} 
              scale={1} 
              rotate="0deg" 
            />
          </Animated.View>
        );
      }

      return null;
    }).reverse();
  };

  return (
    <View style={styles.container}>
      <View style={styles.cardsContainer}>
        {renderCards()}
      </View>

      {currentIndex < petList.length && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.circleButton} onPress={handleUndo} disabled={swipedPets.length === 0}>
            <Ionicons 
              name="arrow-undo" 
              size={24} 
              color={swipedPets.length === 0 ? Colors.GRAY : "#F9BE51"} 
            />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.circleButton} onPress={handleNopeButton}>
            <Ionicons name="close" size={30} color="#FF3B30" />
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.circleButton, styles.likeButton]} onPress={handleLikeButton}>
            <Ionicons name="heart" size={28} color="#fff" />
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
  },
  cardsContainer: {
    flex: 1, 
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginTop: 15 
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    paddingVertical: 20,
    paddingHorizontal: 15,
  },
  circleButton: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.WHITE,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
    margin: 10,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  likeButton: {
    backgroundColor: "#7F00FF", // Purple color for like button
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 0,
  },
  nextCardStyle: {
    position: "absolute",
    width: SCREEN_WIDTH * 0.9,
    height: SCREEN_WIDTH * 1.42, 
    borderRadius: 20,
  },
  emptyStateContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  emptyStateText: {
    fontFamily: "outfit-medium",
    fontSize: 24,
    color: Colors.GRAY,
    marginBottom: 20,
  },
  refreshButton: {
    backgroundColor: Colors.PRIMARY,
    padding: 15,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 150,
  },
  refreshButtonText: {
    fontFamily: "outfit-medium",
    fontSize: 16,
    color: Colors.WHITE,
    marginLeft: 10,
  }
});
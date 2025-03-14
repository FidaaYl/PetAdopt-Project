import React, { useState, useRef, useEffect } from "react";
import { View, Animated, PanResponder, StyleSheet, Dimensions, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import SwipeablePetCard from "./SwipeablePetCard";
import Colors from "../../constants/Colors";
import { useUser } from "@clerk/clerk-expo";
import Shared from "../../Shared/Shared";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

export default function DeckSwiper({ petList, onRefresh, refreshData }) {
  const { user } = useUser();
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
    if (user) {
      getFavorites();
    }
    resetPosition();
  }, [user, petList]);

  const getFavorites = async () => {
    const result = await Shared.GetFavList(user);
    setFavPets(result?.favorites ? result?.favorites : []);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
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

  const swipeRight = () => {
    const currentPet = petList[currentIndex];
    if (currentPet) {
     
      const newSeenPets = new Set(seenPets);
      newSeenPets.add(currentPet.id);
      setSeenPets(newSeenPets);
      
      addToFavorites(currentPet);
      handleSwipeComplete("right");
    }
  };

  const swipeLeft = () => {
    const currentPet = petList[currentIndex];
    if (currentPet) {
      
      const newSeenPets = new Set(seenPets);
      newSeenPets.add(currentPet.id);
      setSeenPets(newSeenPets);
    }
    
    handleSwipeComplete("left");
  };

  const addToFavorites = async (pet) => {
    if (!favPets.includes(pet.id)) {
      const updatedFavs = [...favPets, pet.id];
      await Shared.UpdateFav(user, updatedFavs);
      setFavPets(updatedFavs);
    }
  };

  const handleSwipeComplete = (direction) => {
    const x = direction === "right" ? SCREEN_WIDTH + 100 : -SCREEN_WIDTH - 100;
    Animated.timing(position, {
      toValue: { x, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      const swipedPet = petList[currentIndex];
      setSwipedPets([...swipedPets, { 
        pet: swipedPet, 
        direction 
      }]);
      
      
      findNextUnseenPet();
      
      position.setValue({ x: 0, y: 0 });
    });
  };
  
  
  const findNextUnseenPet = () => {
    let nextIndex = currentIndex + 1;
    
    
    while (nextIndex < petList.length) {
      const nextPet = petList[nextIndex];
      if (!seenPets.has(nextPet.id)) {
        break;
      }
      nextIndex++;
    }
    
    setCurrentIndex(nextIndex);
  };

  const handleUndo = async () => {
    if (swipedPets.length === 0) return;
    
    const lastSwipe = swipedPets[swipedPets.length - 1];
    
   
    const newSeenPets = new Set(seenPets);
    newSeenPets.delete(lastSwipe.pet.id);
    setSeenPets(newSeenPets);
    
    
    if (lastSwipe.direction === "right") {
      const updatedFavs = favPets.filter(id => id !== lastSwipe.pet.id);
      await Shared.UpdateFav(user, updatedFavs);
      setFavPets(updatedFavs);
    }
    
    setCurrentIndex(currentIndex - 1);
    setSwipedPets(swipedPets.slice(0, -1));
  };

  const handleLikeButton = () => {
    swipeRight();
  };

  const handleNopeButton = () => {
    swipeLeft();
  };

  const handleShareButton = () => {
    
    console.log("Share button pressed");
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
            key={pet.id}
            pet={pet}
            position={panResponder}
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
            key={pet.id}
            style={[styles.nextCardStyle, { transform: [{ scale: nextCardScale }] }]}
          >
            <SwipeablePetCard pet={pet} scale={1} rotate="0deg" />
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
          <TouchableOpacity style={styles.undoButton} onPress={handleUndo} disabled={swipedPets.length === 0}>
            <Ionicons 
              name="arrow-undo" 
              size={24} 
              color={swipedPets.length === 0 ? Colors.GRAY : Colors.PRIMARY} 
            />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.nopeButton} onPress={handleNopeButton}>
            <Ionicons name="close" size={32} color="#FF3B30" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.likeButton} onPress={handleLikeButton}>
            <Ionicons name="heart" size={32} color="#7F00FF" />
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
    justifyContent: "space-around",
    width: "100%",
    paddingTop: 30,
    paddingBottom: 0, 
    paddingHorizontal: 30,
    marginTop: 1, 
  },
  undoButton: {
    width: 50,
    height: 50,
    backgroundColor: Colors.WHITE,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 4,
  },
  nopeButton: {
    width: 60,
    height: 60,
    backgroundColor: Colors.WHITE,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 4,
  },
  likeButton: {
    width: 60,
    height: 60,
    backgroundColor: Colors.WHITE,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 4,
  },
  nextCardStyle: {
    position: "absolute",
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_WIDTH * 1.2, 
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
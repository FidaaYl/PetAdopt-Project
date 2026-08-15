import React from "react";
import { View, Text, Image, StyleSheet, Dimensions, Animated, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const getCardDimensions = () => {
  const isLandscape = SCREEN_WIDTH > SCREEN_HEIGHT;
  const cardWidth = isLandscape ? SCREEN_HEIGHT * 0.8 : SCREEN_WIDTH * 0.92;
  
  // For tablets or larger screens
  const isTablet = (SCREEN_WIDTH > 768) || (SCREEN_HEIGHT > 768);
  const aspectRatio = isTablet ? 1.36 : 1.5; 
  
  return {
    width: cardWidth,
    height: cardWidth * aspectRatio,
  };
};

export default function SwipeablePetCard({ pet, position, scale, rotate, likeOpacity, nopeOpacity }) {
  const router = useRouter();
  const { width: cardWidth, height: cardHeight } = getCardDimensions();

  const showDetails = () => {
    router.push({
      pathname: "/pet-details",
      params: pet,
    });
  };

  const fontSize = {
    large: SCREEN_WIDTH * 0.06,
    medium: SCREEN_WIDTH * 0.035,
    small: SCREEN_WIDTH * 0.03,
  };

  const badgeSize = SCREEN_WIDTH * 0.02;

  return (
    <Animated.View
      style={[
        styles.card, 
        {
          width: cardWidth,
          height: cardHeight,
          transform: [{ scale }, { rotate }],
          position: "absolute",
        }
      ]}
      {...(position ? position.panHandlers : {})}
    >
      <Image source={{ uri: pet?.imageUrl }} style={styles.image} />
      
      {likeOpacity && (
        <Animated.View 
          style={[
            styles.likeContainer, 
            { opacity: likeOpacity, padding: badgeSize }
          ]}
        >
          <Text style={[styles.likeText, { fontSize: fontSize.large }]}>LIKE</Text>
        </Animated.View>
      )}
      
      {nopeOpacity && (
        <Animated.View 
          style={[
            styles.nopeContainer, 
            { opacity: nopeOpacity, padding: badgeSize }
          ]}
        >
          <Text style={[styles.nopeText, { fontSize: fontSize.large }]}>NOPE</Text>
        </Animated.View>
      )}
      
      <View style={styles.cardOverlay}>
        <View style={styles.infoContainer}>
          <View style={styles.nameAgeContainer}>
            <Text style={[styles.name, { fontSize: fontSize.large }]}>
              {pet?.name} <Text style={styles.age}>{pet?.age}</Text>
            </Text>
            
            <TouchableOpacity 
              style={styles.infoButton} 
              onPress={showDetails}
              activeOpacity={0.7}
            >
              <Ionicons name="information-circle" size={35} color={Colors.WHITE} />
            </TouchableOpacity>
          </View>
          
          <Text style={[styles.city, { fontSize: fontSize.medium }]}>
            {pet?.city || pet?.breed}
          </Text>
          
          {pet?.personality && (
            <Text style={styles.personality}>{pet?.personality}</Text>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    backgroundColor: Colors.WHITE,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: "hidden",
    
    ...Platform.select({
      ios: {
        shadowRadius: 5,
        shadowOpacity: 0.3,
      },
    }),
  },
  image: {
    width: "100%",
    height: "100%", 
    resizeMode: "cover",
  },
  cardOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 25,
    paddingHorizontal: 20,
    backgroundColor: "rgba(0,0,0,0.3)", 
  },
  infoContainer: {
    width: "100%",
    justifyContent: "space-between",
  },
  nameAgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start", 
    marginBottom: 6,
  },
  name: {
    fontFamily: "outfit-bold",
    color: Colors.WHITE,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 3,
    flex: 1,
    marginRight: 40,
    flexDirection: "row", 
    fontSize: 20,
  },
  age: {
    fontFamily: "outfit-medium",
    color: Colors.WHITE,
    marginLeft: 12,
  },
  city: {
    fontFamily: "outfit",
    color: Colors.WHITE,
    marginTop: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 3,
  },
  personality: {
    fontFamily: "outfit",
    color: Colors.WHITE,
    backgroundColor: "rgba(0,0,0,0.3)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginTop: 8,
    alignSelf: "flex-start",
    overflow: "hidden",
  },
  infoButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  likeContainer: {
    position: "absolute",
    top: "10%",
    left: "5%",
    transform: [{ rotate: "-30deg" }],
    borderWidth: 4,
    borderRadius: 10,
    borderColor: "#4CD964",
    zIndex: 10,
  },
  likeText: {
    fontFamily: "outfit-bold",
    color: "#4CD964",
  },
  nopeContainer: {
    position: "absolute",
    top: "10%",
    right: "5%",
    transform: [{ rotate: "30deg" }],
    borderWidth: 4,
    borderRadius: 10,
    borderColor: "#FF3B30",
    zIndex: 10,
  },
  nopeText: {
    fontFamily: "outfit-bold",
    color: "#FF3B30",
  },
});
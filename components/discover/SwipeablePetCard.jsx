import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  Animated,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const getCardDimensions = () => {
  const isLandscape = SCREEN_WIDTH > SCREEN_HEIGHT;
  const cardWidth = isLandscape ? SCREEN_HEIGHT * 0.8 : SCREEN_WIDTH * 0.9; // Reduced from 0.9

  const isTablet = SCREEN_WIDTH > 768 || SCREEN_HEIGHT > 768;

  const aspectRatio = isTablet ? 1.36 : 1.4;

  return {
    width: cardWidth,
    height: cardWidth * aspectRatio,
  };
};

export default function SwipeablePetCard({
  pet,
  position,
  scale,
  rotate,
  likeOpacity,
  nopeOpacity,
  onPress,
}) {
  const router = useRouter();
  const { width: cardWidth, height: cardHeight } = getCardDimensions();

  const showDetails = () => {
    router.push({
      pathname: "/pet-details",
      params: pet,
    });
  };

  const fontSize = {
    large: SCREEN_WIDTH * 0.055,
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
        },
      ]}
      {...(position ? position.panHandlers : {})}
    >
      <Image source={{ uri: pet?.imageUrl }} style={styles.image} />

      {likeOpacity && (
        <Animated.View
          style={[
            styles.likeContainer,
            { opacity: likeOpacity, padding: badgeSize },
          ]}
        >
          <Text style={[styles.likeText, { fontSize: fontSize.large }]}>
            LIKE
          </Text>
        </Animated.View>
      )}

      {nopeOpacity && (
        <Animated.View
          style={[
            styles.nopeContainer,
            { opacity: nopeOpacity, padding: badgeSize },
          ]}
        >
          <Text style={[styles.nopeText, { fontSize: fontSize.large }]}>
            NOPE
          </Text>
        </Animated.View>
      )}

      <View style={styles.infoContainer}>
        <View style={styles.nameAgeContainer}>
          <Text style={[styles.name, { fontSize: fontSize.large }]}>
            {pet?.name}
          </Text>
          <Text style={[styles.age, { fontSize: fontSize.small }]}>
            {pet?.age} YRS
          </Text>
        </View>

        <Text style={[styles.breed, { fontSize: fontSize.medium }]}>
          {pet?.breed}
        </Text>

        <TouchableOpacity
          style={styles.detailsButton}
          onPress={showDetails}
          activeOpacity={0.7}
        >
          <Text style={[styles.detailsText, { fontSize: fontSize.medium }]}>
            Show Details
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 30,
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
    height: "69%",
    resizeMode: "cover",
  },
  infoContainer: {
    padding: "4%",
    flex: 1,
    justifyContent: "space-between",
  },
  nameAgeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    fontFamily: "outfit-bold",
    flex: 1,
  },
  age: {
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
    backgroundColor: Colors.LIGHT_PRIMARY,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    overflow: "hidden",
    textAlign: "center",
    marginLeft: 8,
  },
  breed: {
    fontFamily: "outfit",
    color: Colors.GRAY,
    marginVertical: 5,
  },
  detailsButton: {
    backgroundColor: Colors.PRIMARY,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 2,
  },
  detailsText: {
    fontFamily: "outfit-medium",
    color: Colors.WHITE,
  },
  likeContainer: {
    position: "absolute",
    top: "10%",
    left: "10%",
    transform: [{ rotate: "-30deg" }],
    borderWidth: 4,
    borderRadius: 10,
    borderColor: "#4CD964",
  },
  likeText: {
    fontFamily: "outfit-bold",
    color: "#4CD964",
  },
  nopeContainer: {
    position: "absolute",
    top: "15%",
    right: "10%",
    transform: [{ rotate: "30deg" }],
    borderWidth: 4,
    borderRadius: 10,
    borderColor: "#FF3B30",
  },
  nopeText: {
    fontFamily: "outfit-bold",
    color: "#FF3B30",
  },
});

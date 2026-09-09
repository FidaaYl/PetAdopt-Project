import React from "react";
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const getCardDimensions = () => {
    // Card takes full width with minimal padding
    const cardWidth = SCREEN_WIDTH * 0.95;
    // Card height is 60% of screen height to match reference design
    const cardHeight = SCREEN_HEIGHT * 0.6;
    
    return {
        width: cardWidth,
        height: cardHeight,
    };
};

export default function PetCard({ pet, isFavorite }) {
    const router = useRouter();
    const { width: cardWidth, height: cardHeight } = getCardDimensions();

    const showDetails = () => {
        router.push({
            pathname: "/pet-details",
            params: pet,
        });
    };

    const fontSize = {
        large: SCREEN_WIDTH * 0.065,
        medium: SCREEN_WIDTH * 0.04,
        small: SCREEN_WIDTH * 0.035,
    };

    return (
        <View
            style={[
                styles.card,
                {
                    width: cardWidth,
                    height: cardHeight,
                }
            ]}
        >
            <View style={styles.imageContainer}>
                <Image source={{ uri: pet?.imageUrl }} style={styles.image} />
                
                {/* Circular Info Icon positioned at bottom-right of image */}
                <TouchableOpacity
                    style={styles.infoButton}
                    onPress={showDetails}
                    activeOpacity={0.8}
                >
                    <Ionicons 
                        name="information" 
                        size={20} 
                        color={Colors.WHITE} 
                    />
                </TouchableOpacity>
            </View>

            <View style={styles.infoContainer}>
                <View style={styles.nameContainer}>
                    <Text 
                        style={[styles.name, { fontSize: fontSize.large }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {pet?.name}
                    </Text>
                    <Text style={[styles.age, { fontSize: fontSize.small }]}>
                        {pet?.age} YRS
                    </Text>
                </View>

                <Text 
                    style={[styles.breed, { fontSize: fontSize.medium }]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                >
                    {pet?.breed}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        backgroundColor: Colors.WHITE,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        overflow: "hidden",
        marginHorizontal: 10,
        ...Platform.select({
            ios: {
                shadowRadius: 10,
                shadowOpacity: 0.15,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    imageContainer: {
        position: "relative",
        width: "100%",
        height: "70%",
    },
    image: {
        width: "100%",
        height: "100%",
        resizeMode: "cover",
    },
    infoButton: {
        position: "absolute",
        bottom: 12,
        right: 12,
        width: 36,
        height: 36,
        backgroundColor: Colors.PRIMARY,
        borderRadius: 18,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3,
        elevation: 5,
        // Semi-transparent background for better visibility over various image backgrounds
        backgroundColor: `${Colors.PRIMARY}E6`, // 90% opacity
    },
    infoContainer: {
        padding: 16,
        flex: 1,
        justifyContent: "space-between",
        backgroundColor: Colors.WHITE,
    },
    nameContainer: {
        flexDirection: "column",
        marginBottom: 8,
    },
    name: {
        fontFamily: "outfit-bold",
        color: Colors.DARK_GRAY,
        marginBottom: 4,
    },
    age: {
        fontFamily: "outfit-medium",
        color: Colors.GRAY,
        alignSelf: "flex-start",
    },
    breed: {
        fontFamily: "outfit",
        color: Colors.GRAY,
        marginBottom: 12,
    },
});
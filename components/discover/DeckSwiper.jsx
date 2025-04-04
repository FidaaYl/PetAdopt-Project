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
import PetCard from "./PetCard"; // Renamed from SwipeablePetCard
import Colors from "../../constants/Colors";
import { useUser } from "@clerk/clerk-expo";
import Shared from "../../Shared/Shared";
import { useRouter } from "expo-router";
import { useRouter } from "expo-router";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

export default function PetCardList({ petList, onRefresh, refreshData }) { // Renamed
    const { user, isSignedIn } = useUser();
    const {signOut} = useClerk();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [favPets, setFavPets] = useState([]);
    const [availablePets, setAvailablePets] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (isSignedIn) {
            getFavoritesAndFilterPets();
        } else {
            setAvailablePets(petList);
            setCurrentIndex(0);
            setFavPets([]);
        }
    }, [user, petList, isSignedIn]);

    const getFavoritesAndFilterPets = async () => {
        setIsLoading(true);
        try {
            const result = await Shared.GetFavList(user);
            const favorites = result?.favorites ? new Set(result.favorites) : new Set();
            setFavPets(Array.from(favorites));

            const available = petList.filter((pet) => !favorites.has(pet.id));
            setAvailablePets(available);
            setCurrentIndex(0);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const addToFavorites = async (pet) => {
        if (!favPets.includes(pet.id)) {
            const updatedFavs = [...favPets, pet.id];
            await Shared.UpdateFav(user, updatedFavs);
            setFavPets(updatedFavs);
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
            // Move to the next pet after liking
            setCurrentIndex((prevIndex) => prevIndex + 1);
        }
    };

    const handleNextButton = () => {
        // Move to the next pet
        setCurrentIndex((prevIndex) => prevIndex + 1);
    };

    const handlePreviousButton = () => {
        // Move to the previous pet
        setCurrentIndex((prevIndex) => Math.max(0, prevIndex - 1));
    };

    const renderCard = () => {
        if (isLoading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.PRIMARY} />
                    <Text style={styles.loadingText}>Loading Pets...</Text>
                </View>
            );
        }
        if (!isSignedIn) {
            return (
                <View style={styles.notSignedInContainer}>
                    <Text style={styles.notSignedInText}>
                        Please log in to view available pets.
                    </Text>
                    <Pressable
                        onPress={() => router.push("/login")}
                        style={styles.loginButton}
                    >
                        <Text style={styles.loginButtonText}>Log In</Text>
                    </Pressable>
                </View>
            );
        }

        if (currentIndex >= availablePets.length) {
            return (
                <View style={styles.emptyStateContainer}>
                    <Text style={styles.emptyStateText}>No more pets available!</Text>
                    <TouchableOpacity
                        style={styles.refreshButton}
                        onPress={() => {
                            setCurrentIndex(0);
                            onRefresh && onRefresh();
                        }}
                    >
                        <Ionicons name="refresh" size={24} color={Colors.WHITE} />
                        <Text style={styles.refreshButtonText}>Refresh</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        const currentPet = availablePets[currentIndex];
        return (
            <PetCard
                pet={currentPet}
                isFavorite={favPets.includes(currentPet.id)}
            />
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.cardContainer}>
                {renderCard()}
            </View>

            {isSignedIn && currentIndex < availablePets.length && (
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={handlePreviousButton}
                        disabled={currentIndex === 0}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={24}
                            color={currentIndex === 0 ? Colors.GRAY : Colors.PRIMARY}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.likeButton} onPress={handleLikeButton}>
                        <Ionicons name="heart" size={32} color="#7F00FF" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={handleNextButton}
                    >
                        <Ionicons name="arrow-forward" size={24} color={Colors.PRIMARY} />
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
    cardContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        marginTop: 15,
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
    navButton: {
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
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    loadingText: {
        marginTop: 10,
        fontFamily: "outfit-medium",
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
        fontSize: 24,
        marginBottom: 20,
        textAlign: "center",
    },
    loginButton: {
        backgroundColor: Colors.PRIMARY,
        padding: 15,
        borderRadius: 10,
        width: "100%",
        alignItems: "center",
    },
    loginButtonText: {
        fontFamily: "outfit-medium",
        fontSize: 18,
        color: Colors.WHITE,
    },
});

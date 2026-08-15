import { View, Text, Pressable } from "react-native";
import React, { useEffect, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import Shared from "./../Shared/Shared";
import { useUser } from "@clerk/clerk-expo";

export default function MarkFav({ pet, color = "black", onUpdateFavorites = () => {} }) {
  const { isSignedIn, user } = useUser();
  const [isFav, setIsFav] = useState(false);

  // Check if the pet is in the favorites list when the component mounts or when pet ID changes
  useEffect(() => {
    if (isSignedIn && user && pet?.id) {
      checkIfFav();
    } else {
      setIsFav(false);
    }
  }, [isSignedIn, user, pet?.id]);

  // Check if the pet is in the favorites list
  const checkIfFav = async () => {
    if (!pet?.id) return;
    
    try {
      const result = await Shared.GetFavList(user);
      const favorites = result?.favorites || [];
      setIsFav(favorites.includes(pet.id)); // Update isFav based on Firestore data
    } catch (error) {
      console.error("Error checking favorites:", error);
      setIsFav(false);
    }
  };

  // Add a pet to the favorites list
  const AddToFav = async () => {
    if (!isSignedIn || !user || !pet?.id) return;
    
    try {
      const result = await Shared.GetFavList(user);
      const favorites = result?.favorites || [];
      
      // Check if already in favorites to prevent duplicates
      if (!favorites.includes(pet.id)) {
        const updatedFavList = [...favorites, pet.id]; // Add the pet ID to the favorites list
        await Shared.UpdateFav(user, updatedFavList); // Update Firestore
        setIsFav(true); // Update local state
        onUpdateFavorites(); // Trigger the callback to refresh the favorites list
        console.log(`Added pet ${pet.id} to favorites`);
      }
    } catch (error) {
      console.error("Error adding to favorites:", error);
    }
  };

  // Remove a pet from the favorites list
  const removeFromFav = async () => {
    if (!isSignedIn || !user || !pet?.id) return;
    
    try {
      const result = await Shared.GetFavList(user);
      const favorites = result?.favorites || [];
      const updatedFavList = favorites.filter((item) => item !== pet.id); // Remove the pet ID from the favorites list
      await Shared.UpdateFav(user, updatedFavList); // Update Firestore
      setIsFav(false); // Update local state
      onUpdateFavorites(); // Trigger the callback to refresh the favorites list
      console.log(`Removed pet ${pet.id} from favorites`);
    } catch (error) {
      console.error("Error removing from favorites:", error);
    }
  };

  if (!isSignedIn || !user || !pet?.id) {
    return (
      <View>
        <Ionicons name="heart-outline" size={30} color={color} />
      </View>
    );
  }

  return (
    <View>
      {isFav ? (
        <Pressable onPress={removeFromFav}>
          <Ionicons name="heart" size={30} color="red" />
        </Pressable>
      ) : (
        <Pressable onPress={AddToFav}>
          <Ionicons name="heart-outline" size={30} color={color} />
        </Pressable>
      )}
    </View>
  );
}
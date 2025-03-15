import { View, Text, Pressable } from "react-native";
import React, { useEffect, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import Shared from "./../Shared/Shared";
import { useUser } from "@clerk/clerk-expo";

export default function MarkFav({ pet, color = "black", onUpdateFavorites = () => {} }) {
  const { user } = useUser();
  const [isFav, setIsFav] = useState(false);

  // Check if the pet is in the favorites list when the component mounts or the user changes
  useEffect(() => {
    if (user) {
      checkIfFav();
    }
  }, [user]);

  // Check if the pet is in the favorites list
  const checkIfFav = async () => {
    try {
      const result = await Shared.GetFavList(user);
      const favorites = result?.favorites || [];
      setIsFav(favorites.includes(pet.id)); // Update isFav based on Firestore data
    } catch (error) {
      console.error("Error checking favorites:", error);
    }
  };

  // Add a pet to the favorites list
  const AddToFav = async () => {
    try {
      const result = await Shared.GetFavList(user);
      const favorites = result?.favorites || [];
      const updatedFavList = [...favorites, pet.id]; // Add the pet ID to the favorites list
      await Shared.UpdateFav(user, updatedFavList); // Update Firestore
      setIsFav(true); // Update local state
      onUpdateFavorites(); // Trigger the callback to refresh the favorites list
    } catch (error) {
      console.error("Error adding to favorites:", error);
    }
  };

  // Remove a pet from the favorites list
  const removeFromFav = async () => {
    try {
      const result = await Shared.GetFavList(user);
      const favorites = result?.favorites || [];
      const updatedFavList = favorites.filter((item) => item !== pet.id); // Remove the pet ID from the favorites list
      await Shared.UpdateFav(user, updatedFavList); // Update Firestore
      setIsFav(false); // Update local state
      onUpdateFavorites(); // Trigger the callback to refresh the favorites list
    } catch (error) {
      console.error("Error removing from favorites:", error);
    }
  };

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
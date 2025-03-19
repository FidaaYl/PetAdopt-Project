import { View, Text, Image, TouchableOpacity, Dimensions } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";
import MarkFav from "../MarkFav";
import { calculatePetAge } from "../../app/Utils/petUtils";

const { width } = Dimensions.get("window");

export default function PetListItem({ pet, onUpdateFavorites }) {
  const router = useRouter();
  const dynamicAge = calculatePetAge(pet?.createdAt, pet?.age);
  return (
    <TouchableOpacity
      onPress={() =>
        router.push({
          pathname: "/pet-details",
          params: pet,
        })
      }
      style={{
        flex: 1, // Take up equal space in the row
        minWidth: width * 0.4, // Set a minimum width (40% of screen width)
        margin: 5, // Add margin for spacing
        backgroundColor: Colors.WHITE,
        borderRadius: 10,
        padding: 10,
      }}
    >
      <View
        style={{
          position: "absolute",
          zIndex: 10,
          right: 10,
          top: 10,
        }}
      >
        <MarkFav
          pet={pet}
          color={"white"}
          onUpdateFavorites={onUpdateFavorites}
        />
      </View>
      <Image
        source={{ uri: pet?.imageUrl }}
        style={{
          width: "100%", // Use 100% of the container width
          height: 135,
          objectFit: "cover",
          borderRadius: 10,
        }}
      />
      <Text
        style={{
          fontFamily: "outfit-medium",
          fontSize: 18,
          marginTop: 5,
        }}
      >
        {pet?.name}
      </Text>
      <View
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 5,
        }}
      >
        <Text
          style={{
            color: Colors.GRAY,
            fontFamily: "outfit",
          }}
        >
          {pet?.breed}
        </Text>
        <Text
          style={{
            fontFamily: "outfit",
            color: Colors.PRIMARY,
            paddingHorizontal: 7,
            borderRadius: 10,
            fontSize: 12,
            backgroundColor: Colors.LIGHT_PRIMARY,
          }}
        >
          {dynamicAge}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

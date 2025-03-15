import { View, Text, FlatList, Pressable, RefreshControl } from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import Shared from "./../../Shared/Shared";
import { useUser } from "@clerk/clerk-expo";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import PetListItem from "./../../components/home/PetListItem";
import Colors from "../../constants/Colors";
import { useRouter, useFocusEffect } from "expo-router";

export default function Favorite() {
  const { isSignedIn, user } = useUser();
  const [favIds, setFavIds] = useState([]);
  const [favPetList, setFavPetList] = useState([]);
  const [loader, setLoader] = useState(false);
  const router = useRouter();

  // Fetch favorite pet IDs and list when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (isSignedIn) {
        GetFavPetIds();
      }
    }, [isSignedIn, user])
  );

  const GetFavPetIds = async () => {
    setLoader(true);
    try {
      const result = await Shared.GetFavList(user);
      setFavIds(result?.favorites || []);
      setLoader(false);

      if (result?.favorites && result.favorites.length > 0) {
        GetFavPetList(result.favorites);
      } else {
        setFavPetList([]); // Clear the list if there are no favorites
      }
    } catch (error) {
      console.error("Error getting favorites:", error);
      setLoader(false);
    }
  };

  const GetFavPetList = async (favId_) => {
    if (!favId_ || favId_.length === 0) {
      setFavPetList([]); // Clear the list if there are no favorites
      return;
    }

    setLoader(true);
    try {
      const q = query(collection(db, "Pets"), where("id", "in", favId_));
      const querySnapshot = await getDocs(q);
      const pets = [];
      querySnapshot.forEach((doc) => {
        pets.push(doc.data());
      });
      setFavPetList(pets);
    } catch (error) {
      console.error("Error getting pet list:", error);
    } finally {
      setLoader(false);
    }
  };

  const handleRefresh = () => {
    if (isSignedIn) {
      GetFavPetIds();
    }
  };

  // Callback function to refresh the favorites list
  const onUpdateFavorites = () => {
    GetFavPetIds(); // Refresh the favorites list
  };

  if (!isSignedIn) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
        <Text style={{ fontFamily: "outfit-medium", fontSize: 24, marginBottom: 20, textAlign: "center" }}>
          Please log in to view your favorite pets.
        </Text>
        <Pressable
          onPress={() => router.push("/login")}
          style={{
            backgroundColor: Colors.PRIMARY,
            padding: 15,
            borderRadius: 10,
            width: "100%",
            alignItems: "center",
          }}
        >
          <Text style={{ fontFamily: "outfit-medium", fontSize: 18, color: Colors.WHITE }}>
            Log In
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <Text style={{ fontFamily: "outfit-medium", fontSize: 30, marginBottom: 10 }}>
        Favorite
      </Text>
      <FlatList
        data={favPetList}
        numColumns={2}
        refreshControl={
          <RefreshControl refreshing={loader} onRefresh={handleRefresh} />
        }
        contentContainerStyle={{ paddingHorizontal: 5 }} // Add horizontal padding
        columnWrapperStyle={{ justifyContent: "space-between" }} // Adjust spacing between columns
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", marginTop: 20 }}>
            <Text style={{ fontFamily: "outfit", fontSize: 16, color: Colors.GRAY }}>
              No favorite pets found.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <PetListItem pet={item} onUpdateFavorites={onUpdateFavorites} />
        )}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
}
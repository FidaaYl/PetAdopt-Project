import { View, Text, FlatList, Pressable, RefreshControl } from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import Shared from "../../../Shared/Shared";
import { useUser } from "@clerk/clerk-expo";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../../config/FirebaseConfig";
import PetListItem from "../../../components/home/PetListItem";
import Colors from "../../../constants/Colors";
import { useRouter, useFocusEffect } from "expo-router";
import { useTranslation } from 'react-i18next'; // Import useTranslation
import './../app/Utils/i18n'; // Ensure i18n is initialized

export default function Favorite() {

  const { isSignedIn, user } = useUser();
  const [favIds, setFavIds] = useState([]);
  const [favPetList, setFavPetList] = useState([]);
  const [loader, setLoader] = useState(false);
  const router = useRouter();

  const { t } = useTranslation(); // Initialize useTranslation

  // Fetch favorite pet IDs and list when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (isSignedIn) {
        GetFavPetIds();
      } else {
        setFavIds([]);
        setFavPetList([]);
      }
    }, [isSignedIn, user])
  );

  const GetFavPetIds = async () => {
    setLoader(true);
    try {
      const result = await Shared.GetFavList(user);
      const favorites = result?.favorites || [];
      setFavIds(favorites);
      
      if (favorites.length > 0) {
        GetFavPetList(favorites);
      } else {
        setFavPetList([]);
        setLoader(false);
      }
    } catch (error) {
      console.error("Error getting favorites:", error);
      setLoader(false);
    }
  };

  const GetFavPetList = async (favId_) => {
    if (!favId_ || favId_.length === 0) {
      setFavPetList([]);
      setLoader(false);
      return;
    }

    try {
      // Handle case where there are many favorites by chunking the array
      // Firestore "in" queries are limited to 10 items
      const pets = [];
      
      // Process in chunks of 10
      for (let i = 0; i < favId_.length; i += 10) {
        const chunk = favId_.slice(i, i + 10);
        const q = query(collection(db, "Pets"), where("id", "in", chunk));
        const querySnapshot = await getDocs(q);
        
        querySnapshot.forEach((doc) => {
          const petData = doc.data();
          // Verify the pet has an id before adding it to the list
          if (petData && petData.id) {
            pets.push(petData);
          }
        });
      }
      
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
    GetFavPetIds();
  };

  if (!isSignedIn) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
        <Text style={{ fontFamily: "outfit-medium", fontSize: 24, marginBottom: 20, textAlign: "center" }}>
          {t('favLogin')}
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
            {t('drawerHome')}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <FlatList
        data={favPetList}
        numColumns={2}
        refreshControl={
          <RefreshControl refreshing={loader} onRefresh={handleRefresh} />
        }
        contentContainerStyle={{ paddingHorizontal: 5, flexGrow: 1 }} // Add padding and ensure content takes up space
        columnWrapperStyle={{ justifyContent: "space-between" }} // Adjust spacing between columns
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", marginTop: 20 }}>
            <Text style={{ fontFamily: "outfit", fontSize: 16, color: Colors.GRAY }}>
              {loader ? "Loading..." : "No favorite pets found."}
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
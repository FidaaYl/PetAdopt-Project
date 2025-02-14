import { View, Text, FlatList } from "react-native";
import React, { useEffect, useState } from "react";
import Shared from "./../../Shared/Shared";
import { useUser } from "@clerk/clerk-expo";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import PetListItem from "./../../components/home/PetListItem";

export default function Favorite() {
  const { user } = useUser();
  const [favIds, setFavIds] = useState([]);
  const [favPetList, setFavPetList] = useState([]);
  const [loader, setLoader] = useState(false);

  useEffect(() => {
    user && GetFavPetIds();
  }, [user]);

  const GetFavPetIds = async () => {
    setLoader(true);
    try {
      const result = await Shared.GetFavList(user);
      setFavIds(result?.favorites || []);
      setLoader(false);

      if (result?.favorites && result.favorites.length > 0) {
        GetFavPetList(result.favorites);
      }
    } catch (error) {
      console.error("Error getting favorites:", error);
      setLoader(false);
    }
  };

  const GetFavPetList = async (favId_) => {
    if (!favId_ || favId_.length === 0) {
      setFavPetList([]);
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
    GetFavPetIds();
  };

  return (
    <View
      style={{
        padding: 20,
        marginTop: 20,
      }}
    >
      <Text
        style={{
          fontFamily: "outfit-medium",
          fontSize: 30,
        }}
      >
        Favorite
      </Text>
      <FlatList
        data={favPetList}
        numColumns={2}
        onRefresh={handleRefresh}
        refreshing={loader}
        renderItem={({ item }) => (
          <View>
            <PetListItem pet={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
}

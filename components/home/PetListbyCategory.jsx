import { View, Text, FlatList } from "react-native";
import React, { useState, useEffect } from "react";
import Category from "./Category";
import { doc, query, where, collection, getDocs } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import PetListItem from "./../../components/home/PetListItem";
import { useFocusEffect } from "@react-navigation/native"; // Import useFocusEffect

export default function PetListbyCategory() {
  const [petList, setPetList] = useState([]);
  const [loader, setLoader] = useState(false);

  // Fetch pet list when the component mounts or the screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      GetPetList("Cats"); // Refresh the pet list when the screen comes into focus
    }, [])
  );

  const GetPetList = async (category) => {
    setLoader(true);
    setPetList([]);
    const q = query(collection(db, "Pets"), where("category", "==", category));
    const querySnapshot = await getDocs(q);

    const pets = [];
    querySnapshot.forEach((doc) => {
      pets.push(doc.data());
    });
    setPetList(pets); // Update the pet list
    setLoader(false);
  };

  return (
    <View>
      <Category category={(value) => GetPetList(value)}></Category>
      <FlatList
        style={{
          marginTop: 10,
        }}
        data={petList}
        renderItem={({ item, index }) => <PetListItem pet={item}></PetListItem>}
        horizontal={true}
        refreshing={loader}
        onRefresh={() => GetPetList("Cats")} // Enable pull-to-refresh
      ></FlatList>
    </View>
  );
}
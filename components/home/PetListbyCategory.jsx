import { View, Text, FlatList } from "react-native";
import React, { useState, useEffect } from "react";
import Category from "./Category";
import { doc, query, where, collection, getDocs } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import PetListItem from "./../../components/home/PetListItem";
export default function PetListbyCategory() {
  const [petList, setPetList] = useState([]);
  const [loader, setLoader] = useState(false);
  useEffect(() => {
    GetPetList("Dogs");
  }, []);
  const GetPetList = async (category) => {
    setLoader(true);
    setPetList([]);
    const q = query(collection(db, "Pets"), where("category", "==", category));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
      setPetList((petList) => [...petList, doc.data()]);
    });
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
        onRefresh={() => GetPetList("Dogs")}
      ></FlatList>
    </View>
  );
}

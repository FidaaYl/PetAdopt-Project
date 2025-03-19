import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  FlatList,
} from "react-native";
import React, { useState } from "react";
import Header from "../../components/home/Header";
import Slider from "../../components/home/Slider";
import PetListbyCategory from "../../components/home/PetListbyCategory";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Colors from "../../constants/Colors";
import { Link } from "expo-router";

export default function Home() {
  const sections = [
    { id: "header", component: <Header /> },
    { id: "slider", component: <Slider /> },
    { id: "petList", component: <PetListbyCategory /> },
  ];
  return (
    <FlatList
      data={sections}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => item.component}
      contentContainerStyle={{ padding: 20 }} // Add padding to the content
    />
  );
}

const styles = StyleSheet.create({
  addNewPetContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    padding: 20,
    marginTop: 20,
    textAlign: "center",
    backgroundColor: Colors.LIGHT_PRIMARY,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
    borderRadius: 15,
    borderStyle: "dashed",
    justifyContent: "center",
  },
});

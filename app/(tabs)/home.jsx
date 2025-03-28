import {
  View,
  Text,
  StyleSheet,
  FlatList,
} from "react-native";
import React from "react";
import Header from "../../components/home/Header";
import Slider from "../../components/home/Slider";
import SearchBar from "../../components/home/SearchBar";
import RecentlyAddedPets from "../../components/home/RecentlyAddedPets";

export default function Home() {
  const sections = [
    { id: "header", component: <Header /> },
    { id: "searchBar", component: <SearchBar /> },
    { id: "slider", component: <Slider /> },
    { id: "recentPets", component: <RecentlyAddedPets /> },
  ];
  
  return (
    <FlatList
      data={sections}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => item.component}
      contentContainerStyle={{ padding: 20 }}
    />
  );
}
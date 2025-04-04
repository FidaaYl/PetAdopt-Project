import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from 'react-i18next'; 
export default function SearchBar() {
  const router = useRouter();
  const { t } = useTranslation(); 
  const handleSearchPress = () => {
    router.push("/search/search");
  };

  return (
    <TouchableOpacity 
      style={styles.searchContainer}
      onPress={handleSearchPress}
    >
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={Colors.GRAY} />
        <Text style={styles.searchText}>{t('searchtitle')}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    marginTop: 15,
    marginBottom: 10,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.LIGHT_PRIMARY,
    shadowColor: Colors.GRAY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchText: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
    marginLeft: 10,
  },
});
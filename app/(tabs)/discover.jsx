import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import DeckSwiper from "../../components/discover/DeckSwiper";
import Category from "../../components/home/Category";
import Colors from "../../constants/Colors";

export default function Discover() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [petList, setPetList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllPets();
  }, []);

  const getAllPets = async () => {
    setLoading(true);
    setPetList([]);
    
    try {
      const querySnapshot = await getDocs(collection(db, "Pets"));
      const pets = [];
      
      querySnapshot.forEach((doc) => {
        const petData = doc.data();
        pets.push(petData);
      });
      
      
      const shuffledPets = shuffleArray(pets);
      setPetList(shuffledPets);
    } catch (error) {
      console.error("Error getting pet list:", error);
    } finally {
      setLoading(false);
    }
  };

  
  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    
  };

  const handleRefresh = () => {
    getAllPets();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Discover</Text>
      <Text style={styles.subtitle}>Swipe right to like, left to skip</Text>
      
      {/* Category selector is still shown but doesn't filter results */}
      <Text style={styles.mixedCategoryText}>Showing pets from all categories</Text>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
          <Text style={styles.loadingText}>Loading pets...</Text>
        </View>
      ) : (
        <View style={styles.swiperContainer}>
          <DeckSwiper 
            petList={petList} 
            onRefresh={handleRefresh}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontFamily: "outfit-medium",
    fontSize: 30,
    marginBottom: 1,
  },
  subtitle: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
    marginBottom: 2.7,
  },
  mixedCategoryText: {
    fontFamily: "outfit-medium",
    fontSize: 17,
    color: Colors.PRIMARY,
    marginBottom: 25, 
  },
  swiperContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
    marginTop: 10,
  },
});
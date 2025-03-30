import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import DeckSwiper from "../../components/discover/DeckSwiper";
import Category from "../../components/home/Category"; // Note: Category component is imported but not used
import Colors from "../../constants/Colors";
import { useTranslation } from 'react-i18next'; // Import the hook

export default function Discover() {
  const { t } = useTranslation(); // Initialize the hook
  const [selectedCategory, setSelectedCategory] = useState("All"); // This state is set but not used for filtering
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
      // Optionally: Add error state and display a translated error message
    } finally {
      setLoading(false);
    }
  };

  // Fisher-Yates (aka Knuth) Shuffle
  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Category selection doesn't filter currently, kept for potential future use
  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
  };

  const handleRefresh = () => {
    getAllPets();
  };

  return (
    <View style={styles.container}>
     
      <Text style={styles.title}>{t('discoverTitle')}</Text>
    
      <Text style={styles.subtitle}>{t('discoverSubtitle')}</Text>

   
      <Text style={styles.mixedCategoryText}>{t('discoverMixedCategoryText')}</Text>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
          
          <Text style={styles.loadingText}>{t('loadingPets')}</Text>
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
    padding: 15,
    
  },
  
  title: {
    fontFamily: 'outfit-bold', // Example font
    fontSize: 24,
    marginBottom: 5,
     color: Colors.DARK_GRAY, // Example color
  },
  subtitle: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
    marginBottom: 3,
  },
  mixedCategoryText: {
    fontFamily: "outfit-medium",
    fontSize: 17,
    color: Colors.PRIMARY,
    marginBottom: 17,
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
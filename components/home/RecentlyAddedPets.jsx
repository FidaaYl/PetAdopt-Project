import React, { useEffect, useState, useRef } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  TouchableOpacity,
  Animated
} from "react-native";
import { getDocs, collection, query, orderBy, limit } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import { useRouter } from "expo-router";
import Colors from "../../constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from 'react-i18next';

export default function RecentlyAddedPets() {
  const [recentPets, setRecentPets] = useState([]);
  const router = useRouter();
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const { t } = useTranslation();

  useEffect(() => {
    fetchRecentPets();
    const autoScrollInterval = setInterval(() => {
      if (recentPets.length > 0 && flatListRef.current) {
        const nextIndex = Math.floor(scrollX._value / 200) + 1;
        flatListRef.current.scrollToIndex({
          index: nextIndex % recentPets.length,
          animated: true,
        });
      }
    }, 3000);

    return () => clearInterval(autoScrollInterval);
  }, [recentPets]);

  const fetchRecentPets = async () => {
    try {
      const petsRef = collection(db, "Pets");
      const q = query(petsRef, orderBy("createdAt", "desc"), limit(5));
      
      const snapshot = await getDocs(q);
      const pets = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setRecentPets(pets);
    } catch (error) {
      console.error("Error fetching recent pets:", error);
    }
  };

  const handlePetPress = (pet) => {
    router.push({
      pathname: "/pet-details",
      params: pet
    });
  };

  const handleViewAll = () => {
    router.push({
      pathname: "/pets/list",
      params: {
        showAllPets: true
      }
    });
  };

  const renderPetCard = ({ item, index }) => {
    const inputRange = [
      (index - 1) * 200,
      index * 200,
      (index + 1) * 200
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.8, 1, 0.8],
      extrapolate: 'clamp'
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.6, 1, 0.6],
      extrapolate: 'clamp'
    });

    return (
      <Animated.View style={[
        styles.petCard, 
        { 
          transform: [{ scale }],
          opacity 
        }
      ]}>
        <TouchableOpacity onPress={() => handlePetPress(item)}>
          <Image 
            source={{ uri: item.imageUrl }} 
            style={styles.petImage} 
          />
          <View style={styles.petDetails}>
            <Text style={styles.petName} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={styles.locationContainer}>
              <Ionicons name="location-outline" size={14} color={Colors.GRAY} />
              <Text style={styles.locationText} numberOfLines={1}>
                {item.city || 'No location'}
              </Text>
            </View>
            <Text style={styles.petType}>{item.type}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.sectionTitle}>{t("recentA")}</Text>
        <TouchableOpacity onPress={handleViewAll}>
          <Text style={styles.viewAllText}>{t("viewA")}</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        ref={flatListRef}
        data={recentPets}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        renderItem={renderPetCard}
        contentContainerStyle={styles.listContainer}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        snapToInterval={200}
        decelerationRate="fast"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontFamily: 'outfit-medium',
    fontSize: 20,
  },
  viewAllText: {
    fontFamily: 'outfit',
    color: Colors.PRIMARY,
  },
  listContainer: {
    paddingRight: 20,
  },
  petCard: {
    width: 180,
    marginRight: 15,
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    shadowColor: Colors.GRAY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  petImage: {
    width: '100%',
    height: 150,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  petDetails: {
    padding: 10,
  },
  petName: {
    fontFamily: 'outfit-medium',
    fontSize: 16,
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontFamily: 'outfit',
    fontSize: 12,
    color: Colors.GRAY,
    marginLeft: 4,
    maxWidth: 140,
  },
  petType: {
    fontFamily: 'outfit',
    fontSize: 12,
    color: Colors.GRAY,
  },
});
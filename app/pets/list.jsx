import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  TouchableOpacity 
} from "react-native";
import { getDocs, collection, query, orderBy } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import { useRouter, useLocalSearchParams } from "expo-router";
import Colors from "../../constants/Colors";
import { Ionicons } from "@expo/vector-icons";

export default function PetsList() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useLocalSearchParams();

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const petsRef = collection(db, "Pets");
      // If showAllPets is true, fetch all pets, otherwise use the recent pets logic
      const q = params.showAllPets 
        ? query(petsRef, orderBy("createdAt", "desc"))
        : query(petsRef, orderBy("createdAt", "desc"), limit(5));
      
      const snapshot = await getDocs(q);
      const petsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setPets(petsList);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching pets:", error);
      setLoading(false);
    }
  };

  const handlePetPress = (pet) => {
    router.push({
      pathname: "/pet-details",
      params: pet
    });
  };

  const renderPetCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.petCard} 
      onPress={() => handlePetPress(item)}
    >
      <Image 
        source={{ uri: item.imageUrl }} 
        style={styles.petImage} 
      />
      <View style={styles.petDetails}>
        <Text style={styles.petName} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.petInfoContainer}>
          <Text style={styles.petType}>{item.type}</Text>
          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={14} color={Colors.GRAY} />
            <Text style={styles.locationText} numberOfLines={1}>
              {item.city}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading pets...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.BLACK} />
        </TouchableOpacity>
        <Text style={styles.sectionTitle}>All Pets</Text>
        <View style={styles.placeholder} />
      </View>
      <FlatList
        data={pets}
        keyExtractor={(item) => item.id}
        renderItem={renderPetCard}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.columnWrapper}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'outfit-medium',
    fontSize: 20,
    textAlign: 'center',
  },
  placeholder: {
    width: 24, // To balance the back button
  },
  listContainer: {
    paddingHorizontal: 10,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  petCard: {
    width: '48%', 
    marginBottom: 15,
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
    height: 180,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  petDetails: {
    padding: 10,
  },
  petName: {
    fontFamily: 'outfit-medium',
    fontSize: 16,
    marginBottom: 5,
  },
  petInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  petType: {
    fontFamily: 'outfit',
    color: Colors.GRAY,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontFamily: 'outfit',
    fontSize: 12,
    color: Colors.GRAY,
    marginRight:80,
    maxWidth: 80,
  },
});
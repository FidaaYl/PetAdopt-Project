import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  TextInput,
  ActivityIndicator,
  Modal,
} from "react-native";
import React, { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../config/FirebaseConfig";
import { collection, query, where, getDocs } from "firebase/firestore";
import Colors from "../../constants/Colors";
import PetListItem from "../../components/home/PetListItem";
import { algerianWilayas } from "../Utils/wilayas";

export default function Search() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [city, setCity] = useState(""); // "" means no specific city, "All Wilayas" for explicit all
  const [selectedCategories, setSelectedCategories] = useState([]); // Changed to array
  const [categoryList, setCategoryList] = useState([]);
  const [petList, setPetList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showProvinceModal, setShowProvinceModal] = useState(false);

  useEffect(() => {
    getCategories();
  }, []);

  const getCategories = async () => {
    try {
      const snapshot = await getDocs(collection(db, "Category"));
      const categories = [];
      snapshot.forEach((doc) => {
        categories.push(doc.data());
      });
      setCategoryList(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    setPetList([]);

    try {
      let q = collection(db, "Pets");
      let conditions = [];

      // Category filter
      if (selectedCategories.length > 0) {
        // Firestore 'in' query supports up to 30 elements in the array.
        // If you expect more, you might need multiple queries or a different approach.
        conditions.push(where("category", "in", selectedCategories));
      }

      // City filter
      if (city && city !== "All Wilayas") { // Only filter if a specific city is chosen
        conditions.push(where("city", "==", city));
      }
      
      if (conditions.length > 0) {
        q = query(q, ...conditions);
      }

      const querySnapshot = await getDocs(q);
      const pets = [];

      querySnapshot.forEach((doc) => {
        const petData = doc.data();
        if (!searchText ||
            petData.name.toLowerCase().includes(searchText.toLowerCase()) ||
            (petData.breed && petData.breed.toLowerCase().includes(searchText.toLowerCase()))) {
          pets.push({ id: doc.id, ...petData }); // Include doc.id if needed for PetListItem
        }
      });

      setPetList(pets);
    } catch (error) {
      console.error("Error searching pets:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProvince = (province) => {
    if (province === "All Wilayas") {
      setCity("All Wilayas"); // Or setCity("") if you prefer to treat "All Wilayas" as no selection
    } else {
      setCity(province);
    }
    setShowProvinceModal(false);
  };

  const handleCategoryToggle = (categoryName) => {
    setSelectedCategories(prevCategories => {
      const currentIndex = prevCategories.indexOf(categoryName);
      if (currentIndex === -1) {
        // Add category
        return [...prevCategories, categoryName];
      } else {
        // Remove category
        return prevCategories.filter(cat => cat !== categoryName);
      }
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.PRIMARY} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search Pets</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={Colors.GRAY} />
          <TextInput
            style={styles.input}
            placeholder="Search by pet name or breed"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <View style={styles.filterRow}>
          <TouchableOpacity
            style={styles.citySelector}
            onPress={() => setShowProvinceModal(true)}
          >
            <Text style={city ? styles.cityText : styles.cityPlaceholder}>
              {city || "Select Province"}
            </Text>
            <Ionicons name="chevron-down" size={20} color={Colors.GRAY} />
          </TouchableOpacity>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            <TouchableOpacity
              style={[
                styles.categoryChip,
                selectedCategories.length === 0 && styles.selectedCategoryChip // "All" is selected if no specific categories are
              ]}
              onPress={() => setSelectedCategories([])} // Clear all selections
            >
              <Text style={[
                styles.categoryText,
                selectedCategories.length === 0 && styles.selectedCategoryText
              ]}>All</Text>
            </TouchableOpacity>

            {categoryList.map((category, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.categoryChip,
                  selectedCategories.includes(category.name) && styles.selectedCategoryChip
                ]}
                onPress={() => handleCategoryToggle(category.name)}
              >
                <Text style={[
                  styles.categoryText,
                  selectedCategories.includes(category.name) && styles.selectedCategoryText
                ]}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultsContainer}>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
        ) : (
          <>
            <Text style={styles.resultsText}>
              {petList.length > 0
                ? `${petList.length} pet${petList.length === 1 ? "" : "s"} found`
                : "No pets found"}
            </Text>

            <FlatList
              data={petList}
              numColumns={2}
              renderItem={({ item }) => (
                <View style={{ flex: 1 / 2, margin: 5 /* Added for spacing */ }}>
                  <PetListItem pet={item} />
                </View>
              )}
              keyExtractor={(item, index) => item.id || index.toString()} // Use pet.id if available
              contentContainerStyle={styles.resultsList}
            />
          </>
        )}
      </View>

      <Modal
        visible={showProvinceModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowProvinceModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Province</Text>
              <TouchableOpacity onPress={() => setShowProvinceModal(false)}>
                <Ionicons name="close" size={24} color={Colors.PRIMARY} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={algerianWilayas} // Use the modified list
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.provinceItem}
                  onPress={() => handleSelectProvince(item)}
                >
                  <Text style={styles.provinceText}>{item}</Text>
                  {city === item && (
                    <Ionicons name="checkmark" size={20} color={Colors.PRIMARY} />
                  )}
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.provinceList}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f9f9",
    padding: 15,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 17, // Consider using `paddingTop: getStatusBarHeight()` for better SafeArea handling
    marginBottom: 15,
  },
  headerTitle: {
    fontFamily: "outfit-medium",
    fontSize: 20,
  },
  searchSection: {
    marginBottom: 15,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.LIGHT_PRIMARY,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    fontFamily: "outfit",
    fontSize: 16,
    marginLeft: 10,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  citySelector: {
    flex: 1, // Adjust flex distribution if needed
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.LIGHT_PRIMARY,
    marginRight: 10,
  },
  cityText: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.PRIMARY, // Or keep Colors.GRAY if it looks better for selected
  },
  cityPlaceholder: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
  },
  categoryScroll: {
    flex: 2, // Adjust flex distribution if needed
  },
  categoryChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: Colors.WHITE, // Default unselected background
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.LIGHT_PRIMARY,
  },
  selectedCategoryChip: { // Style for selected category chips
    backgroundColor: Colors.SECONDARY,
    borderColor: Colors.SECONDARY,
  },
  categoryText: {
    fontFamily: "outfit",
    color: Colors.PRIMARY, // Default text color
  },
  selectedCategoryText: { // Style for text in selected category chips
    color: Colors.WHITE, // Or Colors.PRIMARY if background is light
  },
  searchButton: {
    backgroundColor: Colors.PRIMARY,
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
  },
  searchButtonText: {
    color: Colors.WHITE,
    fontFamily: "outfit-medium",
    fontSize: 16,
  },
  resultsContainer: {
    flex: 1,
  },
  resultsText: {
    fontFamily: "outfit-medium",
    fontSize: 16,
    marginBottom: 10,
  },
  resultsList: {
    paddingBottom: 20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: Colors.WHITE,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LIGHT_PRIMARY,
  },
  modalTitle: {
    fontFamily: "outfit-medium",
    fontSize: 18,
    color: Colors.PRIMARY,
  },
  provinceList: {
    paddingHorizontal: 15,
  },
  provinceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  provinceText: {
    fontFamily: "outfit",
    fontSize: 16,
  },
});
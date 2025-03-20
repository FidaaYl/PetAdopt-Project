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
  import { db } from "../config/FirebaseConfig";
  import { collection, query, where, getDocs } from "firebase/firestore";
  import Colors from "../constants/Colors";
  import PetListItem from "../components/home/PetListItem";
  
  export default function Search() {
    const router = useRouter();
    const [searchText, setSearchText] = useState("");
    const [city, setCity] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [categoryList, setCategoryList] = useState([]);
    const [petList, setPetList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showProvinceModal, setShowProvinceModal] = useState(false);
    
    // List of Algerian provinces
    const algerianProvinces = [
      "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", 
      "Béchar", "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", 
      "Tizi Ouzou", "Alger", "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", 
      "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", 
      "M'Sila", "Mascara", "Ouargla", "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", 
      "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued", "Khenchela", 
      "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", 
      "Ghardaïa", "Relizane", "El M'Ghair", "El Meniaa", "Ouled Djellal", 
      "Bordj Baji Mokhtar", "Béni Abbès", "Timimoun", "Touggourt", "Djanet", 
      "In Salah", "In Guezzam"
    ];
    
    // Load categories on component mount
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
        
        // Add filters if applicable
        if (selectedCategory) {
          q = query(q, where("category", "==", selectedCategory));
        }
        
        if (city) {
          q = query(q, where("city", "==", city));
        }
        
        const querySnapshot = await getDocs(q);
        const pets = [];
        
        querySnapshot.forEach((doc) => {
          const petData = doc.data();
          // If there's text search, filter by name or breed
          if (!searchText || 
              petData.name.toLowerCase().includes(searchText.toLowerCase()) ||
              petData.breed.toLowerCase().includes(searchText.toLowerCase())) {
            pets.push(petData);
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
      setCity(province);
      setShowProvinceModal(false);
    };
    
    return (
      <View style={styles.container}>
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.PRIMARY} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Search Pets</Text>
          <View style={{ width: 24 }} />
        </View>
        
        {/* Search inputs */}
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
                  selectedCategory === "" && styles.selectedCategory
                ]}
                onPress={() => setSelectedCategory("")}
              >
                <Text style={styles.categoryText}>All</Text>
              </TouchableOpacity>
              
              {categoryList.map((category, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.categoryChip,
                    selectedCategory === category.name && styles.selectedCategory
                  ]}
                  onPress={() => setSelectedCategory(category.name)}
                >
                  <Text style={styles.categoryText}>{category.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>Search</Text>
          </TouchableOpacity>
        </View>
        
        {/* Results */}
        <View style={styles.resultsContainer}>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.PRIMARY} />
          ) : (
            <>
              <Text style={styles.resultsText}>
                {petList.length > 0 ? `${petList.length} pets found` : "No pets found"}
              </Text>
              
              <FlatList
                data={petList}
                numColumns={2}
                renderItem={({ item }) => (
                  <View style={{ flex: 1/2 }}>
                    <PetListItem pet={item} />
                  </View>
                )}
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.resultsList}
              />
            </>
          )}
        </View>
  
        {/* Province Selection Modal */}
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
                data={algerianProvinces}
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
      marginTop: 40,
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
      flex: 1,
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
      color: Colors.PRIMARY,
    },
    cityPlaceholder: {
      fontFamily: "outfit",
      fontSize: 16,
      color: Colors.GRAY,
    },
    categoryScroll: {
      flex: 2,
    },
    categoryChip: {
      paddingHorizontal: 15,
      paddingVertical: 8,
      backgroundColor: Colors.LIGHT_PRIMARY,
      borderRadius: 20,
      marginRight: 8,
      borderWidth: 1,
      borderColor: Colors.LIGHT_PRIMARY,
    },
    selectedCategory: {
      backgroundColor: Colors.SECONDARY,
      borderColor: Colors.SECONDARY,
    },
    categoryText: {
      fontFamily: "outfit",
      color: Colors.PRIMARY,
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
    // Modal styles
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
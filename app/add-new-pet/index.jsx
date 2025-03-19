import {
  View,
  Text,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Pressable,
  ToastAndroid,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState, useMemo } from "react";
import { useNavigation, useRouter, useLocalSearchParams } from "expo-router";
import Colors from "../../constants/Colors";
import { Picker } from "@react-native-picker/picker";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import * as ImagePicker from "expo-image-picker";
import { decode } from "base64-arraybuffer";
import { supabase } from "./../../config/initSupabase";
import { useUser } from "@clerk/clerk-expo";
import { algerianWilayas } from "../../app/Utils/wilayas";
import { isEqual } from "lodash";

export default function AddNewPet() {
  const navigation = useNavigation();
  const router = useRouter();
  const petData = useLocalSearchParams();

  const [formData, setFormData] = useState({
    name: "",
    category: "Dogs",
    breed: "",
    age: "",
    sex: "Male",
    weight: "",
    address: "",
    city: "",
    about: "",
  });
  const [image, setImage] = useState(null);
  const { user } = useUser();
  const [loader, setLoader] = useState(false);
  const [filename, setFilename] = useState("");
  const [base64, setBase64] = useState("");
  const [type, setType] = useState("");
  const [categoryList, setCategoryList] = useState([]);

  // Memoize petData to avoid unnecessary re-renders
  const memoizedPetData = useMemo(() => petData, [JSON.stringify(petData)]);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: memoizedPetData ? "Edit Pet" : "Add New Pet", // Dynamic title
    });
    GetCategories();

    // Pre-fill form if editing
    if (memoizedPetData && !isEqual(memoizedPetData, formData)) {
      setFormData(memoizedPetData);
      setImage(memoizedPetData.imageUrl);
    }
  }, [memoizedPetData]);

  const GetCategories = async () => {
    setCategoryList([]);
    const snapshot = await getDocs(collection(db, "Category"));
    snapshot.forEach((doc) => {
      setCategoryList((categoryList) => [...categoryList, doc.data()]);
    });
  };

  const imagePicker = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      base64: true,
    });

    if (!result.canceled) {
      const { uri, fileName, base64, type } = result.assets[0];

      // Generate a unique filename if fileName is not available
      const uniqueFilename = fileName || `pet-${Date.now()}.jpg`;

      setImage(uri);
      setFilename(uniqueFilename); // Set the filename
      setBase64(base64);
      setType(type || "image/jpeg"); // Default to "image/jpeg" if type is missing
    }
  };

  const uploadImage = async () => {
    if (!filename || !base64 || !type) {
      console.error("Filename, base64, or type is missing.");
      return;
    }

    try {
      console.log("Starting upload...");

      const { error } = await supabase.storage
        .from("pet")
        .upload(filename, decode(base64), {
          contentType: type,
        });

      if (error) {
        console.error("Error uploading profile picture:", error);
        return null;
      }

      console.log("Getting public URL...");
      const { data } = await supabase.storage
        .from("pet")
        .getPublicUrl(filename);

      console.log("Profile picture URL:", data);
      SaveFormData(data.publicUrl);
    } catch (error) {
      console.error("Error in uploadProfilePictureToSupabase:", error);
      return null;
    }
  };

  const handleInputChange = (fieldName, fieldValue) => {
    setFormData((prev) => ({ ...prev, [fieldName]: fieldValue }));
  };

  const onSubmit = () => {
    console.log("Form Data:", formData); // Log form data for debugging

    // Check if all required fields are filled
    const requiredFields = [
      "name",
      "category",
      "breed",
      "age",
      "sex",
      "weight",
      "city",
      "about",
    ];
    const isFormValid = requiredFields.every(
      (field) => formData[field] && formData[field].trim() !== ""
    );

    if (!isFormValid) {
      ToastAndroid.show("Please fill all required fields", ToastAndroid.SHORT);
      return;
    }

    setLoader(true);

    // If editing and no new image is selected, use the existing image URL
    if (memoizedPetData && image === memoizedPetData.imageUrl) {
      SaveFormData(memoizedPetData.imageUrl); // Use the existing image URL
    } else if (image) {
      // If a new image is selected, upload it
      uploadImage();
    } else {
      // If no image is selected and it's a new pet, show an error
      ToastAndroid.show("Please select an image", ToastAndroid.SHORT);
      setLoader(false);
    }
  };

  const SaveFormData = async (ImageUrl) => {
    try {
      if (memoizedPetData) {
        // Update existing pet
        await updateDoc(doc(db, "Pets", memoizedPetData.id), {
          ...formData,
          imageUrl: ImageUrl,
          username: user?.fullName,
          email: user?.primaryEmailAddress?.emailAddress,
          userImage: user?.imageUrl,
          updatedAt: serverTimestamp(),
        });
        console.log("Pet updated successfully!");
      } else {
        // Add new pet
        const docId = Date.now().toString();
        await setDoc(doc(db, "Pets", docId), {
          ...formData,
          imageUrl: ImageUrl,
          username: user?.fullName,
          email: user?.primaryEmailAddress?.emailAddress,
          userImage: user?.imageUrl,
          id: docId,
          createdAt: serverTimestamp(),
        });
        console.log("Pet added successfully!");
      }

      setLoader(false);
      router.back(); // Navigate back to the previous screen
    } catch (error) {
      console.error("Error saving data:", error);
      setLoader(false);
      alert("Failed to save data. Please try again.");
    }
  };

  return (
    <ScrollView
      style={{
        padding: 20,
      }}
      contentContainerStyle={{
        paddingBottom: 40,
      }}
    >
      <Text
        style={{
          fontFamily: "outfit-medium",
          fontSize: 20,
        }}
      >
        {memoizedPetData ? "Edit Pet" : "Add New Pet for Adoption"}
      </Text>
      <Pressable onPress={imagePicker}>
        {!image ? (
          <Image
            source={require("./../../assets/images/paws.png")}
            style={{
              width: 100,
              height: 100,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: Colors.GRAY,
            }}
          />
        ) : (
          <Image
            source={{ uri: image }}
            style={{
              width: 100,
              height: 100,
              borderRadius: 15,
            }}
          />
        )}
      </Pressable>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Pet Name *</Text>
        <TextInput
          style={styles.input}
          value={formData.name || ""}
          onChangeText={(value) => handleInputChange("name", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Pet Category *</Text>
        <Picker
          selectedValue={formData.category}
          style={styles.input2}
          onValueChange={(itemValue) => {
            handleInputChange("category", itemValue);
          }}
        >
          {categoryList.map((category, index) => (
            <Picker.Item
              key={index}
              label={category.name}
              value={category.name}
            />
          ))}
        </Picker>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Breed *</Text>
        <TextInput
          style={styles.input}
          value={formData.breed || ""}
          onChangeText={(value) => handleInputChange("breed", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Age *</Text>
        <TextInput
          style={styles.input}
          value={formData.age || ""}
          keyboardType="number-pad"
          onChangeText={(value) => handleInputChange("age", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Gender *</Text>
        <Picker
          selectedValue={formData.sex}
          style={styles.input2}
          onValueChange={(itemValue) => {
            handleInputChange("sex", itemValue);
          }}
        >
          <Picker.Item label="Male" value="Male" />
          <Picker.Item label="Female" value="Female" />
        </Picker>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Weight *</Text>
        <TextInput
          style={styles.input}
          value={formData.weight || ""}
          keyboardType="number-pad"
          onChangeText={(value) => handleInputChange("weight", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Address</Text>
        <TextInput
          style={styles.input}
          value={formData.address || ""}
          onChangeText={(value) => handleInputChange("address", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Pet City *</Text>
        <Picker
          selectedValue={formData.city}
          style={styles.input2}
          onValueChange={(itemValue) => {
            handleInputChange("city", itemValue);
          }}
        >
          {algerianWilayas.map((wilaya, index) => (
            <Picker.Item key={index} label={wilaya} value={wilaya} />
          ))}
        </Picker>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>About *</Text>
        <TextInput
          style={[styles.input, { height: 120, textAlignVertical: "top" }]}
          value={formData.about || ""}
          numberOfLines={5}
          multiline={true}
          onChangeText={(value) => handleInputChange("about", value)}
        />
      </View>
      <TouchableOpacity
        style={styles.button}
        disabled={loader}
        onPress={onSubmit}
      >
        {loader ? (
          <ActivityIndicator size="large" />
        ) : (
          <Text
            style={{
              fontFamily: "outfit-medium",
              fontSize: 18,
              textAlign: "center",
            }}
          >
            {memoizedPetData ? "Update" : "Submit"}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    marginVertical: 5,
  },
  input2: {
    backgroundColor: Colors.WHITE,
    borderRadius: 7,
    fontFamily: "outfit",
  },
  input: {
    padding: 15,
    backgroundColor: Colors.WHITE,
    borderRadius: 7,
    fontFamily: "outfit",
  },
  label: {
    marginVertical: 5,
    fontFamily: "outfit",
  },
  button: {
    padding: 15,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 7,
    marginVertical: 10,
    marginBottom: 50,
  },
});

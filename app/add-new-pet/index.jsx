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
  Alert, // Import Alert
} from "react-native";
import React, { useEffect, useState } from "react";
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
import { useTranslation } from 'react-i18next'; // Import useTranslation

export default function AddNewPet() {
  const { t } = useTranslation(); // Initialize useTranslation
  const navigation = useNavigation();
  const router = useRouter();
  const petData = useLocalSearchParams();

  const [formData, setFormData] = useState({
    name: "",
    category: "Dogs",
    breed: "",
    age: "",
    sex: t('genderMale'), // Initialize with translated default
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

  const isEditMode = !!petData?.id;

  useEffect(() => {
    navigation.setOptions({
      headerTitle: isEditMode ? t('editPetTitle') : t('addNewPetTitle'),
    });

    GetCategories();

    if (isEditMode && !isEqual(petData, formData)) {
        const initialData = { ...petData, sex: petData.sex || t('genderMale') }; // Ensure sex initialization
        setFormData(initialData);
        setImage(petData.imageUrl);
    } else if (!isEditMode && formData.sex !== t('genderMale')) {
        // Ensure default sex is set correctly when switching to add mode
        setFormData(prev => ({ ...prev, sex: t('genderMale') }));
    }
  }, [isEditMode, t]); // Add t dependency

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
      const uniqueFilename = fileName || `pet-${Date.now()}.jpg`;
      setImage(uri);
      setFilename(uniqueFilename);
      setBase64(base64);
      setType(type || "image/jpeg");
    }
  };

  const uploadImage = async () => {
    if (!filename || !base64 || !type) {
      console.error("Filename, base64, or type is missing.");
      return null; // Indicate failure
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
        return null; // Indicate failure
      }
      console.log("Getting public URL...");
      const { data } = supabase.storage
        .from("pet")
        .getPublicUrl(filename);
      if (!data?.publicUrl) {
          console.error("Failed to get public URL");
          return null; // Indicate failure
      }
      console.log("Profile picture URL:", data);
      await SaveFormData(data.publicUrl); // await SaveFormData here
      return data.publicUrl; // Return URL after save attempt
    } catch (error) {
      console.error("Error in uploadImage:", error);
      return null; // Indicate failure
    }
  };


  const handleInputChange = (fieldName, fieldValue) => {
    setFormData((prev) => ({ ...prev, [fieldName]: fieldValue }));
  };

  const onSubmit = async () => { // Make async
    console.log("Form Data:", formData);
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
      (field) => formData[field] && String(formData[field]).trim() !== ""
    );

    if (!isFormValid) {
      ToastAndroid.show(t('fillAllFieldsToast'), ToastAndroid.SHORT);
      return;
    }
     if (!image) {
         ToastAndroid.show(t('selectImageToast'), ToastAndroid.SHORT);
         return;
     }


    setLoader(true);
    try {
        if (isEditMode && image === petData.imageUrl) {
          await SaveFormData(petData.imageUrl);
        } else if (image && base64) {
          const imageUrl = await uploadImage(); // This now internally calls SaveFormData
          if (!imageUrl) {
              // If upload or subsequent save failed, error is handled inside those functions
              // We might need to stop the loader if SaveFormData failed and didn't stop it
               setLoader(false); // Ensure loader stops if upload fails before saving
          }
        } else {
            // Handle case where image exists but base64 doesn't (shouldn't normally happen in this flow)
            ToastAndroid.show(t('selectImageToast'), ToastAndroid.SHORT); // Re-prompt
            setLoader(false);
        }
    } catch (error) {
        console.error("Unexpected error during onSubmit:", error);
        
        setLoader(false);
    }
  };


  const SaveFormData = async (ImageUrl) => {
      if (!ImageUrl) {
          // Handle case where ImageUrl is null/undefined (e.g., upload failed)
          // Use a relevant error message
           setLoader(false);
           return;
      }
       if (!user) {
          
           setLoader(false);
           return;
       }

    try {
      if (isEditMode) {
        await updateDoc(doc(db, "Pets", petData.id), {
          ...formData,
          imageUrl: ImageUrl,
          username: user?.fullName,
          email: user?.primaryEmailAddress?.emailAddress,
          userImage: user?.imageUrl,
          updatedAt: serverTimestamp(),
        });
        ToastAndroid.show(t('petUpdateSuccess'), ToastAndroid.SHORT);
      } else {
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
        ToastAndroid.show(t('petAddSuccess'), ToastAndroid.SHORT);
      }
      setLoader(false);
      router.back();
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
        {isEditMode ? t('editPetScreenTitle') : t('addNewPetScreenTitle')}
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
        <Text style={styles.label}>{t('labelName')} *</Text>
        <TextInput
          style={styles.input}
          value={formData.name || ""}
          onChangeText={(value) => handleInputChange("name", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>{t('labelCategory')} *</Text>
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
        <Text style={styles.label}>{t('labelBreed')} *</Text>
        <TextInput
          style={styles.input}
          value={formData.breed || ""}
          onChangeText={(value) => handleInputChange("breed", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>{t('labelAge')} *</Text>
        <TextInput
          style={styles.input}
          value={formData.age || ""}
          keyboardType="number-pad"
          onChangeText={(value) => handleInputChange("age", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>{t('labelSex')} *</Text>
        <Picker
          selectedValue={formData.sex}
          style={styles.input2}
          onValueChange={(itemValue) => {
            handleInputChange("sex", itemValue);
          }}
        >
          <Picker.Item label={t('genderMale')} value={t('genderMale')} />
          <Picker.Item label={t('genderFemale')} value={t('genderFemale')} />
        </Picker>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>{t('labelWeight')} *</Text>
        <TextInput
          style={styles.input}
          value={formData.weight || ""}
          keyboardType="number-pad"
          onChangeText={(value) => handleInputChange("weight", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>{t('labelAddress')}</Text>
        <TextInput
          style={styles.input}
          value={formData.address || ""}
          onChangeText={(value) => handleInputChange("address", value)}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>{t('labelCity')} *</Text>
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
        <Text style={styles.label}>{t('labelAbout')} *</Text>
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
          <ActivityIndicator size="large" color={Colors.WHITE}/>
        ) : (
          <Text
            style={{
              fontFamily: "outfit-medium",
              fontSize: 18,
              textAlign: "center",
              color: Colors.WHITE
            }}
          >
            {isEditMode ? t('updateButton') : t('submitButton')}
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
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY,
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
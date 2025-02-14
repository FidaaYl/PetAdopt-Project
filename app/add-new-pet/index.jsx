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
import React, { useEffect, useState } from "react";
import { useNavigation, useRouter } from "expo-router";
import Colors from "../../constants/Colors";
import { Picker } from "@react-native-picker/picker";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { db } from "./../../config/FirebaseConfig";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from 'expo-file-system'
import { decode } from 'base64-arraybuffer'
import { supabase } from './../../config/initSupabase'
import { FileObject } from '@supabase/storage-js'
import { useUser } from "@clerk/clerk-expo";

export default function AddNewPet() {
  const navigation = useNavigation();
  const [formData, setFormData] = useState({
    category: "Dogs",
    sex: "Male",
  });
  const [gender, setGender] = useState();
  const [categoryList, setCategoryList] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState();
  const [image, setImage] = useState();
  const {user}=useUser();
  const [loader, setLoader] = useState(false);
  const router = useRouter();
  const [filename, setFilename] = useState('');
  const [base64, setBase64] = useState('');
  const [type, setType] = useState('');

  useEffect(() => {
    navigation.setOptions({
      headerTitle: "Add New Pet",
    });
    GetCategories();
  }, []);

  const GetCategories = async () => {
    setCategoryList([]);
    const snapshot = await getDocs(collection(db, "Category"));
    snapshot.forEach((doc) => {
      setCategoryList((categoryList) => [...categoryList, doc.data()]);
    });
  };

  const imagePicker = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      base64: true
      
    });

    

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setFilename(result.assets[0].fileName);
      setBase64(result.assets[0].base64);
      setType(result.assets[0].type);
    }

  };

  const uploadImage = async () => {
    try {
      console.log("Starting upload...");
        
   
  
        // Convert the file URI to blob
        
        const { error } = await supabase
          .storage
          .from('pet')
          .upload(filename, decode(base64), {
            
            contentType: type, // Specify the content type
            
          });
  
        if (error) {
          console.error('Error uploading profile picture:', error);
          return null;
        }
        console.log("Getting public URL...");
        const { data } = await supabase
          .storage
          .from('pet')
          .getPublicUrl(filename);
  
        console.log('Profile picture URL:', data);
        SaveFormData(data.publicUrl)
        
      } catch (error) {
        console.error('Error in uploadProfilePictureToSupabase:', error);
        return null;
      }
  }

  const handleInputChange = (fieldName, fieldValue) => {
    setFormData((prev) => ({ ...prev, [fieldName]: fieldValue }));
  };
  const onSubmit = () => {
    if (Object.keys(formData).length != 8) {
      ToastAndroid.show("Enter All Details", ToastAndroid.SHORT);
      return;
    }
    setLoader(true);
    uploadImage()
  };
  const SaveFormData=async(ImageUrl)=>{
    const docId=Date.now().toString();
    try {
      // Save the document to Firestore
      await setDoc(doc(db, "Pets", docId), {
        ...formData, // Spread the existing form data
        imageUrl: ImageUrl, // Add the image URL
        username: user?.fullName, // Add the user's full name (if available)
        email: user?.primaryEmailAddress?.emailAddress, // Add the user's email (if available)
        userImage: user?.imageUrl, // Add the user's image URL (if available)
        id: docId, // Add the document ID
      });
  
      console.log("Data saved successfully!"); // Log success message
      setLoader(false); // Hide the loader
      router.replace('/(tabs)/home'); // Navigate to the home screen
    } catch (error) {
      console.error("Error saving data:", error); // Log the error
      setLoader(false); // Hide the loader in case of error
      // Optionally, you can show an error message to the user
      alert("Failed to save data. Please try again.");
    }
  }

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
        Add New Pet for adoption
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
          onChangeText={(value) => handleInputChange("name", value)}
        ></TextInput>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Pet Category *</Text>
        <Picker
          selectedValue={selectedCategory}
          style={styles.input2}
          onValueChange={(itemValue, itemIndex) => {
            setSelectedCategory(itemValue);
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
          onChangeText={(value) => handleInputChange("breed", value)}
        ></TextInput>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Age*</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          onChangeText={(value) => handleInputChange("age", value)}
        ></TextInput>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Gender *</Text>
        <Picker
          selectedValue={gender}
          style={styles.input2}
          onValueChange={(itemValue, itemIndex) => {
            setGender(itemValue);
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
          keyboardType="number-pad"
          onChangeText={(value) => handleInputChange("weight", value)}
        ></TextInput>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Address</Text>
        <TextInput
          style={styles.input}
          onChangeText={(value) => handleInputChange("address", value)}
        ></TextInput>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>About *</Text>
        <TextInput
          style={[styles.input, { height: 120, textAlignVertical: "top" }]}
          numberOfLines={5}
          multiline={true}
          onChangeText={(value) => handleInputChange("about", value)}
        ></TextInput>
      </View>
      <TouchableOpacity style={styles.button} disabled={loader} onPress={onSubmit}>
        {loader ? (
          <ActivityIndicator size="large"  />
        ) : (
          <Text
          style={{
            fontFamily: "outfit-medium",
            fontSize: 18,
            textAlign: "center",
          }}
        >
          Submit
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

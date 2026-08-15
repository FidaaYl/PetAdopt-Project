// --- File: components/services/ProviderForm.jsx ---

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView, // Keep ScrollView if form might be long
  Pressable,
  TouchableOpacity, // Import TouchableOpacity for the icon button
  Alert, // Import Alert
} from "react-native";
import Colors from "../../constants/Colors";
import { Picker } from "@react-native-picker/picker";
import { useTranslation } from "react-i18next";
import Ionicons from "@expo/vector-icons/Ionicons"; // Import Ionicons

// This is the functional component for the form
const ProviderForm = ({ onSubmit, onCancel }) => {
  const { t } = useTranslation(); // Using plain text below, but keep hook if used elsewhere

  // State variables
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  // --- Handler for the Location Icon Press ---
  const handleGetCurrentLocation = async () => {
    // --- Location fetching logic will go here ---
    // Example using expo-location (install package first: npx expo install expo-location)
    /*
    try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Permission to access location was denied. Please enable it in settings.');
          return;
        }

        // Get current position (can adjust accuracy options)
        Alert.alert('Fetching Location', 'Getting your current location...'); // Feedback
        let currentPosition = await Location.getCurrentPositionAsync({});

        // Optional: Reverse geocode coordinates to get an address string
        let addressResult = await Location.reverseGeocodeAsync({
          latitude: currentPosition.coords.latitude,
          longitude: currentPosition.coords.longitude,
        });

        if (addressResult && addressResult.length > 0) {
          const addr = addressResult[0];
          const formattedAddress = `${addr.streetNumber || ''} ${addr.street || ''}, ${addr.city || ''}, ${addr.region || ''} ${addr.postalCode || ''}`;
          setLocation(formattedAddress.trim()); // Set the input field
           Alert.alert('Location Set', `Location set to: ${formattedAddress.trim()}`);
        } else {
            // Fallback if geocoding fails, use coordinates
            const coordsString = `Lat: ${currentPosition.coords.latitude.toFixed(4)}, Lon: ${currentPosition.coords.longitude.toFixed(4)}`;
            setLocation(coordsString);
             Alert.alert('Location Set', `Location set to coordinates: ${coordsString}`);
        }

      } catch (error) {
        console.error("Error getting location:", error);
        Alert.alert('Location Error', 'Could not get current location. Please enter manually.');
      }
      */
    // --- ---

    // For now, just show an alert
    Alert.alert(
      "Get Location",
      "(Functionality to get current location will be added here)"
    );
    console.log("Get current location pressed");
  };
  // --- End Handler ---

  const handleSubmit = () => {
    if (!name || !email || !serviceType || !location) {
      // --- Using plain text alert ---
      Alert.alert(
        "Missing Information",
        "Please fill in all required fields (*)"
      );
      return;
    }
    const formData = { name, email, phone, serviceType, location, description };
    console.log("Provider Form Data:", formData);
    onSubmit(formData);
  };

  return (
    <View style={styles.formContainer}>
      {/* --- Using plain text labels/placeholders --- */}
      <Text style={styles.label}>Full Name *</Text>
      <TextInput /* ... name input props ... */
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder={"Enter your full name"}
        placeholderTextColor={Colors.GRAY}
      />

      <Text style={styles.label}>Email Address *</Text>
      <TextInput /* ... email input props ... */
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder={"Enter your email address"}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor={Colors.GRAY}
      />

      <Text style={styles.label}>Phone Number *</Text>
      <TextInput /* ... phone input props ... */
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder={"Enter your phone number"}
        keyboardType="phone-pad"
        placeholderTextColor={Colors.GRAY}
      />

      <Text style={styles.label}>Service Type *</Text>
      <View style={styles.pickerContainer}>
        <Picker /* ... picker props ... */
          selectedValue={serviceType}
          onValueChange={(itemValue) => setServiceType(itemValue)}
          style={styles.picker}
          prompt={"Pick A Service"}
        >
          <Picker.Item label={"Select a Service !"} value="" enabled={false} />
          <Picker.Item label={"Vet"} value="vet" />
          <Picker.Item label={"Store"} value="store" />
          <Picker.Item label={"Nanny"} value="nanny" />
          <Picker.Item label={"Spa"} value="spa" />
          <Picker.Item label={"Training"} value="training" />
        </Picker>
      </View>

      {/* --- Location Field with Icon --- */}
      <Text style={styles.label}>Location *</Text>
      <View style={styles.locationInputContainer}>
        <TextInput
          style={styles.locationInput} // Use new style to allow space for icon
          value={location}
          onChangeText={setLocation}
          placeholder={"Enter address or use current location"} // Updated placeholder
          placeholderTextColor={Colors.GRAY}
        />
        <TouchableOpacity
          onPress={handleGetCurrentLocation}
          style={styles.locationIcon}
        >
          <Ionicons name="locate-outline" size={24} color={Colors.PRIMARY} />
        </TouchableOpacity>
      </View>
      {/* --- End Location Field --- */}

      <Text style={styles.label}>Description *</Text>
      <TextInput /* ... description input props ... */
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder={"Description"}
        multiline
        numberOfLines={4}
        placeholderTextColor={Colors.GRAY}
        textAlignVertical="top"
      />

      {/* ... Image Picker Placeholder ... */}

      <Pressable style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Submit</Text>
      </Pressable>

      {onCancel && (
        <Pressable
          style={[styles.button, styles.cancelButton]}
          onPress={onCancel}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
      )}
      {/* --- --- */}
    </View>
  );
};

// --- Updated Styles ---
const styles = StyleSheet.create({
  formContainer: {},
  label: {
    fontSize: 16,
    fontFamily: "outfit-medium",
    color: Colors.DARK_GRAY,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    // Style for general inputs (Name, Email, Phone, Description)
    backgroundColor: Colors.WHITE,
    borderWidth: 1,
    borderColor: Colors.BORDER_LIGHT || Colors.LIGHT_GRAY, // Use BORDER_LIGHT if defined
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "outfit",
    color: Colors.DARK_GRAY,
    marginBottom: 10,
  },
  // --- Styles for Location Input Row ---
  locationInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.WHITE,
    borderWidth: 1,
    borderColor: Colors.BORDER_LIGHT || Colors.LIGHT_GRAY,
    borderRadius: 8,
    marginBottom: 10, // Same margin as other inputs
  },
  locationInput: {
    flex: 1, // Input takes most space
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "outfit",
    color: Colors.DARK_GRAY,
    // Removed background/border styles, handled by container now
  },
  locationIcon: {
    padding: 10, // Touch area around icon
  },
  // --- End Location Styles ---
  textArea: {
    minHeight: 100,
    height: 100,
    textAlignVertical: "top",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.BORDER_LIGHT || Colors.LIGHT_GRAY,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: Colors.WHITE,
    justifyContent: "center",
    height: 55,
  },
  picker: {
    width: "100%",
  },
  button: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 25,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  buttonText: {
    color: Colors.WHITE,
    fontSize: 18,
    fontFamily: "outfit-bold",
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: Colors.GRAY,
    elevation: 0,
    shadowOpacity: 0,
  },
  cancelButtonText: {
    color: Colors.GRAY,
    fontSize: 18,
    fontFamily: "outfit-bold",
  },
});

export default ProviderForm;

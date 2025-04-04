// components/CitySelectorModal.jsx
import React, { useState } from "react";
import { View, Text, Modal, StyleSheet, TouchableOpacity } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { algerianWilayas } from "../app/Utils/wilayas";
import Colors from "../constants/Colors";
import { useUser } from "@clerk/clerk-expo";
import { useTranslation } from 'react-i18next'; 
const CitySelectorModal = ({ isVisible, onClose, onCitySelect }) => {
  const [selectedCity, setSelectedCity] = useState("");
  const { user } = useUser();
  const { t } = useTranslation(); 
  const handleCitySelection = async () => {
    if (selectedCity) {
      try {
        await user.updateUnsafeMetadata({ city: selectedCity });
        onCitySelect(selectedCity);
        onClose();
      } catch (error) {
        console.error("Error updating user metadata:", error);
        alert("Error saving city. Please try again.");
      }
    } else {
      alert("Please select a city.");
    }
  };

  return (
    <Modal visible={isVisible} transparent={true} animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{t('selectcity')}</Text>
          <Picker
            selectedValue={selectedCity}
            style={styles.cityPicker}
            onValueChange={(itemValue, itemIndex) => setSelectedCity(itemValue)}
          >
            <Picker.Item label="Select City" value="" />
            {algerianWilayas.map((wilaya, index) => (
              <Picker.Item key={index} label={wilaya} value={wilaya} />
            ))}
          </Picker>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={handleCitySelection}
          >
            <Text style={styles.selectButtonText}>{t('selectCityPrompt')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    backgroundColor: Colors.WHITE,
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "outfit-medium",
    marginBottom: 20,
  },
  cityPicker: {
    width: "100%",
    height: 50,
    marginBottom: 20,
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 7,
  },
  selectButton: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 7,
    marginBottom: 10,
  },
  selectButtonText: {
    color: Colors.WHITE,
    fontFamily: "outfit-medium",
    fontSize: 16,
  },
  cancelButton: {
    paddingVertical: 10,
  },
  cancelButtonText: {
    color: Colors.GRAY,
    fontFamily: "outfit",
    fontSize: 16,
  },
});

export default CitySelectorModal;

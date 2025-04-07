import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Modal,
  I18nManager,
  Platform
} from "react-native";
import { Stack, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../../constants/Colors";
import { useTheme } from "react-native-paper";
import i18n from "../../app/Utils/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@clerk/clerk-expo";

export default function Settings() {
  const { colors } = useTheme();
  const { signOut } = useAuth();
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);
  const router = useRouter();
  // Set initial language and handle RTL
  useEffect(() => {
    const loadLanguage = async () => {
      const savedLanguage = await AsyncStorage.getItem('user-language');
      if (savedLanguage) {
        i18n.changeLanguage(savedLanguage);
        setCurrentLanguage(savedLanguage);
        handleRTL(savedLanguage);
      }
    };
    loadLanguage();
  }, []);

  const handleRTL = (language) => {
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      I18nManager.forceRTL(language === 'ar');
      I18nManager.allowRTL(language === 'ar');
    }
  };

  const changeLanguage = async (newLanguage) => {
    try {
      await i18n.changeLanguage(newLanguage);
      await AsyncStorage.setItem('user-language', newLanguage);
      setCurrentLanguage(newLanguage);
      handleRTL(newLanguage);
      setLanguageModalVisible(false);
    } catch (error) {
      console.error("Error changing language:", error);
    }
  };

  const LanguageOption = ({ languageCode, languageName, flag }) => (
    <TouchableOpacity
      style={[
        styles.modalOption,
        currentLanguage === languageCode && styles.selectedOption,
        { backgroundColor: colors.surface }
      ]}
      onPress={() => changeLanguage(languageCode)}
    >
      <Text style={[styles.flag, { marginRight: 10 }]}>{flag}</Text>
      <Text style={[styles.modalOptionText, { color: colors.text }]}>
        {languageName}
      </Text>
      {currentLanguage === languageCode && (
        <Ionicons 
          name="checkmark" 
          size={20} 
          color={Colors.PRIMARY} 
          style={styles.checkIcon}
        />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: i18n.t("settings"),
          headerTitleStyle: {
            fontFamily: "outfit-medium",
          },
        }}
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Account Section */}
        

        {/* Preferences Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {i18n.t("preferences")}
          </Text>
          <TouchableOpacity style={styles.option}>
            <Ionicons name="color-palette" size={22} color={Colors.PRIMARY} />
            <Text style={[styles.optionText, { color: colors.text }]}>
              {i18n.t("theme")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.option}
            onPress={() => setLanguageModalVisible(true)}
          >
            <Ionicons name="globe" size={22} color={Colors.PRIMARY} />
            <View style={styles.languageOptionContainer}>
              <Text style={[styles.optionText, { color: colors.text }]}>
                {i18n.t("language")}
              </Text>
              <Text style={[styles.currentLanguage, { color: colors.secondary }]}>
                {currentLanguage.toUpperCase()}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Other Section */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {i18n.t("other")}
          </Text>
          <TouchableOpacity
            style={styles.option}
            onPress={() => {
              signOut();
              router.push("/home");
            }}
          >
            <Ionicons name="log-out" size={22} color="#FF3B30" />
            <Text style={[styles.optionText, { color: "#FF3B30" }]}>
              {i18n.t("logout")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={languageModalVisible}
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={[styles.modalView, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {i18n.t("selectLanguage")}
              </Text>
              <TouchableOpacity
                onPress={() => setLanguageModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.languageOptionsContainer}>
              <LanguageOption 
                languageCode="en" 
                languageName={i18n.t("english")} 
                flag="🇬🇧" 
              />
              <LanguageOption 
                languageCode="fr" 
                languageName={i18n.t("french")} 
                flag="🇫🇷" 
              />
              <LanguageOption 
                languageCode="ar" 
                languageName={i18n.t("arabic")} 
                flag="🇸🇦" 
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontFamily: "outfit-bold",
    fontSize: 18,
    marginBottom: 12,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#f0f0f0",
  },
  languageOptionContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  currentLanguage: {
    fontFamily: "outfit",
    fontSize: 14,
    opacity: 0.7,
  },
  optionText: {
    fontFamily: "outfit",
    fontSize: 16,
    marginLeft: 12,
  },
  centeredView: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalView: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: "outfit-bold",
    fontSize: 20,
  },
  closeButton: {
    padding: 4,
  },
  languageOptionsContainer: {
    marginTop: 8,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 8,
  },
  selectedOption: {
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  modalOptionText: {
    fontFamily: "outfit",
    fontSize: 16,
    flex: 1,
  },
  flag: {
    fontSize: 20,
  },
  checkIcon: {
    marginLeft: 8,
  },
});
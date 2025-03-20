import React, { useState } from "react"; // Make sure useState is imported
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Modal,
} from "react-native";
import { Stack } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../constants/Colors";
import { useTheme } from "react-native-paper";
import i18n from "../app/Utils/i18n";
import * as Localization from "expo-localization";

export default function Settings() {
  const { colors } = useTheme();
  const [languageModalVisible, setLanguageModalVisible] = useState(false);

  const changeLanguage = (newLanguage) => {
    i18n.locale = newLanguage;
    setLanguageModalVisible(false);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Stack.Screen
        options={{
          title: i18n.t("settings"),
          headerTitleStyle: {
            fontFamily: "outfit-medium",
          },
        }}
      />
      <ScrollView>
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {i18n.t("account")}
          </Text>
          <TouchableOpacity style={styles.option}>
            <Ionicons name="person" size={22} color={Colors.PRIMARY} />
            <Text style={[styles.optionText, { color: colors.text }]}>
              {i18n.t("profileSettings")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.option}>
            <Ionicons name="notifications" size={22} color={Colors.PRIMARY} />
            <Text style={[styles.optionText, { color: colors.text }]}>
              {i18n.t("notifications")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.option}>
            <Ionicons name="lock-closed" size={22} color={Colors.PRIMARY} />
            <Text style={[styles.optionText, { color: colors.text }]}>
              {i18n.t("privacy")}
            </Text>
          </TouchableOpacity>
        </View>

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
            <Text style={[styles.optionText, { color: colors.text }]}>
              {i18n.t("language")}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {i18n.t("other")}
          </Text>
          <TouchableOpacity style={styles.option}>
            <Ionicons name="log-out" size={22} color="#FF3B30" />
            <Text style={[styles.optionText, { color: "#FF3B30" }]}>
              {i18n.t("logout")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Language Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={languageModalVisible}
        onRequestClose={() => {
          setLanguageModalVisible(!languageModalVisible);
        }}
      >
        <View style={styles.centeredView}>
          <View style={[styles.modalView, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {i18n.t("selectLanguage")}
            </Text>
            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => changeLanguage("en")}
            >
              <Text style={[styles.modalOptionText, { color: colors.text }]}>
                {i18n.t("english")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => changeLanguage("fr")}
            >
              <Text style={[styles.modalOptionText, { color: colors.text }]}>
                {i18n.t("french")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => changeLanguage("ar")}
            >
              <Text style={[styles.modalOptionText, { color: colors.text }]}>
                {i18n.t("arabic")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setLanguageModalVisible(false)}
            >
              <Text
                style={[styles.modalCloseButtonText, { color: colors.primary }]}
              >
                {i18n.t("cancel")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  section: {
    backgroundColor: "#fff",
    marginBottom: 20,
    padding: 15,
    borderRadius: 8,
    marginHorizontal: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontFamily: "outfit-bold",
    fontSize: 18,
    marginBottom: 15,
    color: "#333",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  optionText: {
    fontFamily: "outfit",
    fontSize: 16,
    marginLeft: 15,
    color: "#333",
  },
});

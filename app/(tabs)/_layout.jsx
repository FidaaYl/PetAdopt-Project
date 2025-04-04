import { View } from "react-native";
import React from "react";
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../../constants/Colors";
import { TouchableOpacity } from "react-native-gesture-handler";
import { useNavigation } from "expo-router";
import { useTranslation } from 'react-i18next'; 
export default function TabLayout() {
  const navigation = useNavigation();
  const { t } = useTranslation(); 
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.PRIMARY,
        headerLeft: () => (
          <TouchableOpacity 
            onPress={() => navigation.openDrawer()}
            style={{ marginLeft: 15 }}
          >
            <Ionicons name="menu" size={24} color={Colors.PRIMARY} />
          </TouchableOpacity>
        ),
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTitleStyle: {
          fontFamily: 'outfit-medium',
        },
      }}
    >
      <Tabs.Screen
        name="home" // Keep name as the route identifier
        options={{
          title: t('tabHome'), // Translate Tab title (also used as Header title by default)
          headerShown: true, // Keep header visible for the menu icon
          tabBarIcon: ({ color, size }) => ( // Pass size for consistency
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: t('tabDiscover'), // Translate Tab title
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="paw" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={{
          title: t('tabInbox'), // Translate Tab title
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubble" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="tailtalks" // Assuming the screen file is named tailtalks.js or similar
        options={{
          title: t('tabTailTalks'), // Translate Tab title
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="logo-octocat" size={size} color={color} />
            // Consider a more standard icon if 'logo-octocat' isn't universally recognized
            // <Ionicons name="megaphone" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
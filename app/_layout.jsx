import { Drawer } from "expo-router/drawer";
import { useFonts } from "expo-font";
import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "./../constants/Cache.ts";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { View, StyleSheet, BackHandler, TouchableOpacity } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../constants/Colors";
import { useTranslation } from 'react-i18next';
import './../app/Utils/i18n';
import { useEffect } from "react";
import { useRouter, useSegments } from "expo-router";
import { useNavigation } from "@react-navigation/native";


export default function RootLayout() {
  const { t } = useTranslation();
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const router = useRouter();
  const segments = useSegments();

  const [fontsLoaded] = useFonts({
    outfit: require("./../assets/fonts/Outfit-Regular.ttf"),
    "outfit-medium": require("./../assets/fonts/Outfit-Medium.ttf"),
    "outfit-bold": require("./../assets/fonts/Outfit-Bold.ttf"),
  });
  const navigation = useNavigation();

  useEffect(() => {
    const backAction = () => {
      const current = segments.join("/");

      // Manual navigation map
      const backMap = {
        "sideBar/profile": "/(tabs)",
        "sideBar/favorite/favorite": "/(tabs)",
        "sideBar/settings": "/(tabs)",
        "search/index": "/(tabs)",
        "user-post/index": "/(tabs)",
        "pet-details/index": "/(tabs)",
      };

      if (backMap[current]) {
        router.push(backMap[current]);
        return true; // prevent default
      }

      // If at root level
      if (segments.length <= 1 || segments[0] === "(tabs)") {
        return false; // allow default behavior (exit app)
      }

      // Fallback
      router.push("/(tabs)");
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [segments]);

  if (!fontsLoaded) {
    return <View style={styles.container} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
        <Drawer
          screenOptions={({ route }) => ({
            headerShown: true,
            drawerActiveBackgroundColor: Colors.PRIMARY,
            drawerActiveTintColor: "#fff",
            drawerInactiveTintColor: "#333",
            drawerLabelStyle: {
              fontFamily: "outfit-medium",
              fontSize: 16,
              marginLeft: 20,
            },
            headerLeft: (props) => {
              // Only show drawer icon on home screen (tabs)
              if (route.name === "(tabs)") {
                return (
                  <TouchableOpacity
                    onPress={() => props.onPress()}
                    style={{ marginLeft: 15 }}
                  >
                    <Ionicons name="menu" size={24} color={Colors.PRIMARY} />
                  </TouchableOpacity>
                );
              }
              // Show back button on all other screens
              return (
                <TouchableOpacity
                  onPress={() => router.back()}
                  style={{ marginLeft: 15 }}
                >
                  <Ionicons name="arrow-back" size={24} color={Colors.PRIMARY} />
                </TouchableOpacity>
              );
            },
          })}
        >
          {/* Home screen with drawer icon */}
          <Drawer.Screen
            name="index"
            options={{
              headerShown: false,
              drawerItemStyle: { display: "none" },
              title: t('drawerHome'),
            }}
          />
          
          {/* Main tabs screen with drawer icon */}
          <Drawer.Screen
            name="(tabs)"
            options={{
              headerShown: false,
              title: t('drawerHome'),
              drawerIcon: ({ color }) => (
                <Ionicons name="home" size={22} color={color} />
              ),
            }}
          />

          {/* Other drawer screens with back button */}
          <Drawer.Screen
            name="sideBar/profile"
            options={{
              title: t('drawerProfile'),
              drawerIcon: ({ color }) => (
                <Ionicons name="person" size={22} color={color} />
              ),
            }}
          />
          <Drawer.Screen
            name="sideBar/favorite/favorite"
            options={{
              title: t('drawerFavorites'),
              drawerIcon: ({ color }) => (
                <Ionicons name="heart" size={22} color={color} />
              ),
            }}
          />
          <Drawer.Screen
            name="sideBar/settings"
            options={{
              title: t('drawerSettings'),
              drawerIcon: ({ color }) => (
                <Ionicons name="settings" size={22} color={color} />
              ),
            }}
          />

          {/* Screens that shouldn't appear in drawer */}
          <Drawer.Screen
            name="sideBar/help/help"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="sideBar/about/about"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="chat/index"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="login/index"
            options={{
              title: "Login",
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="user-post/index"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="add-new-pet/index"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="pet-details/index"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="Utils/i18n"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="Utils/wilayas"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="Utils/petUtils"
            options={{
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="search/index"
            options={{
              title: "Search",
              drawerItemStyle: { display: "none" },
            }}
          />
          <Drawer.Screen
            name="pets/index"
            options={{
              title: "All pet",
              drawerItemStyle: { display: "none" },
            }}
          />
        </Drawer>
      </ClerkProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
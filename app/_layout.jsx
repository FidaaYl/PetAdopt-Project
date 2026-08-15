import { Drawer } from "expo-router/drawer";
import { useFonts } from "expo-font";
import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "./../constants/Cache.ts";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { View, StyleSheet } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../constants/Colors";
import { useTranslation } from "react-i18next"; // Import useTranslation
import "./../app/Utils/i18n"; // Ensure i18n is initialized

export default function RootLayout() {
  const { t } = useTranslation(); // Initialize useTranslation
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
 
  const [fontsLoaded] = useFonts({
    outfit: require("./../assets/fonts/Outfit-Regular.ttf"),
    "outfit-medium": require("./../assets/fonts/Outfit-Medium.ttf"),
    "outfit-bold": require("./../assets/fonts/Outfit-Bold.ttf"),
  });

  if (!fontsLoaded) {
    return <View style={styles.container} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
        <Drawer
          screenOptions={{
            headerShown: true,
            drawerActiveBackgroundColor: Colors.PRIMARY,
            drawerActiveTintColor: "#fff",
            drawerInactiveTintColor: "#333",
            drawerLabelStyle: {
              fontFamily: "outfit-medium",
              fontSize: 16,
              marginLeft: 20,
            },
          }}
        >
          <Drawer.Screen
            name="index"
            options={{
              headerShown: false,
              drawerItemStyle: { display: "none" },
              title: t("drawerHome"),
            }}
          />
          <Drawer.Screen
            name="(tabs)"
            options={{
              headerShown: false,
              title: t("drawerHome"),
              drawerIcon: ({ color }) => (
                <Ionicons name="home" size={22} color={color} />
              ),
            }}
          />
          <Drawer.Screen
            name="sideBar/profile"
            options={{
              title: t("drawerProfile"),
              drawerIcon: ({ color }) => (
                <Ionicons name="person" size={22} color={color} />
              ),
            }}
          />
          <Drawer.Screen
            name="sideBar/favorite/favorite"
            options={{
              title: t("drawerFavorites"),
              drawerIcon: ({ color }) => (
                <Ionicons name="heart" size={22} color={color} />
              ),
            }}
          />
          {/* === START: ADD THIS BLOCK === */}
          <Drawer.Screen
            name="apply-service" // Links to app/apply-service.jsx
            options={{
              title: t("sidebar.joinUs"), // Displays "Join Us" - Add this key to translations!
              drawerIcon: (
                { color, size } // Use size parameter
              ) => (
                // Choose an icon like briefcase or person-add
                <Ionicons name="briefcase" size={22} color={color} />
              ),
              // Ensure label style is consistent if needed, inheriting from screenOptions might be enough
              // drawerLabelStyle: { marginLeft: -20, fontFamily: 'outfit-medium', fontSize: 16 }
            }}
          />
          {/* === END: ADD THIS BLOCK === */}
          <Drawer.Screen
            name="sideBar/settings"
            options={{
              title: t("drawerSettings"),
              drawerIcon: ({ color }) => (
                <Ionicons name="settings" size={22} color={color} />
              ),
            }}
          />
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

          {/* These screens should not appear in the drawer */}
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
              drawerItemStyle: { display: "none" },
            }}
          />
          {/* Ensure the services screen is hidden from the drawer */}
          <Drawer.Screen
            name="services" // Route: /services
            options={{
              drawerItemStyle: { display: "none" }, // This hides it from the menu
              // Still set title for the header bar when navigating TO this screen
              title: t("servicesScreen.title"), // Use a default title here
            }}
          />
          <Drawer.Screen
            name="service-details" // Matches the file name app/service-details.jsx
            options={{
              drawerItemStyle: { display: "none" }, // This hides it from the list
              // You might still want a title for the header bar when on this screen
              // title: "Service Details", // Optional: Set a default header title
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

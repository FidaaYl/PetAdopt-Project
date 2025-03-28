import { Drawer } from 'expo-router/drawer';
import { useFonts } from "expo-font";
import { ClerkProvider } from '@clerk/clerk-expo';
import { tokenCache } from './../constants/Cache.ts';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, StyleSheet } from 'react-native';
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../constants/Colors";

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  
  const [fontsLoaded] = useFonts({
    'outfit': require('./../assets/fonts/Outfit-Regular.ttf'),
    'outfit-medium': require('./../assets/fonts/Outfit-Medium.ttf'),
    'outfit-bold': require('./../assets/fonts/Outfit-Bold.ttf')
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
            drawerActiveTintColor: '#fff',
            drawerInactiveTintColor: '#333',
            drawerLabelStyle: {
              fontFamily: 'outfit-medium',
              fontSize: 16,
              marginLeft: 20,
            },
          }}
        >
          <Drawer.Screen 
            name="index" 
            options={{
              headerShown: false, 
              drawerItemStyle: { display: 'none' },
              title: "Home",
            }} 
          />
          <Drawer.Screen 
            name="(tabs)" 
            options={{
              headerShown: false, 
              title: "Home",
              drawerIcon: ({ color }) => (
                <Ionicons name="home" size={22} color={color} />
              ),
            }} 
          />
          <Drawer.Screen 
            name="sideBar/profile" 
            options={{
              title: "Profile",
              drawerIcon: ({ color }) => (
                <Ionicons name="person" size={22} color={color} />
              ),
            }} 
          />
          <Drawer.Screen 
            name="sideBar/favorite/favorite" 
            options={{
              title: "Favorites",
              drawerIcon: ({ color }) => (
                <Ionicons name="heart" size={22} color={color} />
              ),
            }} 
          />
          <Drawer.Screen 
            name="sideBar/settings" 
            options={{
              title: "Settings",
              drawerIcon: ({ color }) => (
                <Ionicons name="settings" size={22} color={color} />
              ),
            }} 
          />
          <Drawer.Screen 
            name="sideBar/help/help" 
            options={{
              title: "Help & Support",
              drawerIcon: ({ color }) => (
                <Ionicons name="help-circle" size={22} color={color} />
              ),
            }} 
          />
          <Drawer.Screen 
            name="sideBar/about/about" 
            options={{
              title: "About",
              drawerIcon: ({ color }) => (
                <Ionicons name="information-circle" size={22} color={color} />
              ),
            }} 
          />
          
          {/* These screens should not appear in the drawer */}
          <Drawer.Screen 
            name="chat/index" 
            options={{
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="login/index" 
            options={{
              title: "Login",
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="user-post/index" 
            options={{
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="add-new-pet/index" 
            options={{
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="pet-details/index" 
            options={{
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="Utils/i18n" 
            options={{
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="search/search" 
            options={{
              title: "Search",
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="lostPet/lostPetList" 
            options={{
              title: "",
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="lostPet/reportLostPet" 
            options={{
              title: "",
              drawerItemStyle: { display: 'none' },
            }} 
          />
          <Drawer.Screen 
            name="pets/list" 
            options={{
              title: "",
              drawerItemStyle: { display: 'none' },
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
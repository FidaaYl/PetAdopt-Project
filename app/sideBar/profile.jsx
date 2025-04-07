import { View, Text, Image, FlatList, TouchableOpacity, Pressable, StyleSheet } from "react-native"; // Added StyleSheet
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { useUser, useAuth } from "@clerk/clerk-expo";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";
import { useTranslation } from 'react-i18next'; // Import useTranslation

export default function Profile() {
  const { t } = useTranslation(); // Initialize useTranslation
  const { isSignedIn, user } = useUser();
  const router = useRouter();
  const { signOut } = useAuth();

  const Menu = [
    {
      id: 1,
      name: "Add New Pet",
      icon: "add-circle",
      path: "/add-new-pet",
    },
    {
      id: 5,
      name: "My Post",
      icon: "bookmark",
      path: "/../user-post",
    },
    {
      id: 2,
      name: "Favorites",
      icon: "heart",
      path: "sideBar/favorite/favorite",
    },
    {
      id: 3,
      name: "Inbox",
      icon: "chatbubble",
      path: "/(tabs)/inbox",
    },
    {
      id: 4,
      name: "Logout",
      icon: "exit",
      path: "/logout", // Path is not used for logout action
    },
  ];

  const onPressMenu = (menu) => {
    if (menu.name == "Logout") {
      signOut();
      // router.push("/login"); // Clerk handles redirect
      return;
    }
    router.push(menu?.path);
  };

  if (!isSignedIn) {
    return (
      <View style={styles.loginContainer}>
        <Text style={styles.loginPromptText}>
          {t('profileLoginPrompt')} {/* Translate */}
        </Text>
        <Pressable
          onPress={() => router.push("/login")}
          style={styles.loginButton}
        >
          <Text style={styles.loginButtonText}>
            {t('logIn')} {/* Translate */}
          </Text>
        </Pressable>
      </View>
    );
  }

  const renderProfileHeader = () => (
    <View>
      <View style={styles.profileHeader}>
        <Image
          source={{ uri: user?.imageUrl }}
          style={styles.profileImage}
        />
        <Text style={styles.profileName}>
          {user?.fullName}
        </Text>
        <Text style={styles.profileEmail}>
          {user?.primaryEmailAddress?.emailAddress}
        </Text>
      </View>
    </View>
  );

  return (
    <FlatList
      data={Menu}
      ListHeaderComponent={renderProfileHeader}
      contentContainerStyle={styles.listContentContainer}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => onPressMenu(item)}
          key={item.id}
          style={styles.menuItem}
        >
          <Ionicons
            name={item?.icon}
            size={30}
            color={Colors.PRIMARY}
            style={styles.iconStyle}
          />
          <Text style={styles.menuItemText}>
            {/* Translate menu item name, handle 'Logout' case difference */}
            {t(item.name === 'Logout' ? 'logout' : item.name)}
          </Text>
        </TouchableOpacity>
      )}
      keyExtractor={(item) => item.id.toString()}
    />
  );
}

// Using simplified StyleSheet based on original inline styles
const styles = StyleSheet.create({
    loginContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 10
    },
    loginPromptText: {
        fontFamily: "outfit-medium",
        fontSize: 24,
        marginBottom: 20,
        textAlign: "center"
    },
    loginButton: {
        backgroundColor: Colors.PRIMARY,
        padding: 15,
        borderRadius: 10,
        width: "100%",
        alignItems: "center",
    },
    loginButtonText: {
        fontFamily: "outfit-medium",
        fontSize: 18,
        color: Colors.WHITE
    },
    profileHeader: {
        display: "flex",
        alignItems: "center",
        marginVertical: 25
    },
    profileImage: {
        width: 80,
        height: 80,
        borderRadius: 99
    },
    profileName: {
        fontFamily: "outfit-bold",
        fontSize: 20,
        marginTop: 6
    },
    profileEmail: {
        fontFamily: "outfit",
        fontSize: 16,
        color: Colors.GRAY
    },
    listContentContainer: {
        padding: 10
    },
    menuItem: {
        marginVertical: 10,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: Colors.WHITE,
        padding: 10,
        borderRadius: 10,
    },
    iconStyle: {
        padding: 10,
        backgroundColor: Colors.LIGHT_PRIMARY,
        borderRadius: 10,
    },
    menuItemText: {
        fontFamily: "outfit-medium",
        fontSize: 20
    }
});

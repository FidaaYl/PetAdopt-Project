import { View, Text, Image, FlatList, TouchableOpacity, Pressable } from "react-native";
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { useUser, useAuth } from "@clerk/clerk-expo";
import Colors from "../../constants/Colors";
import { useRouter } from "expo-router";

export default function Profile() {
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
      path: "/(tabs)/favorite",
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
      path: "/logout",
    },
  ];

  const onPressMenu = (menu) => {
    if (menu.name == "Logout") {
      signOut();
      router.push("/login");
      return;
    }
    router.push(menu?.path);
  };

  if (!isSignedIn) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
        <Text style={{ fontFamily: "outfit-medium", fontSize: 24, marginBottom: 20, textAlign: "center" }}>
          Please log in to access your profile.
        </Text>
        <Pressable
          onPress={() => router.push("/login")}
          style={{
            backgroundColor: Colors.PRIMARY,
            padding: 15,
            borderRadius: 10,
            width: "100%",
            alignItems: "center",
          }}
        >
          <Text style={{ fontFamily: "outfit-medium", fontSize: 18, color: Colors.WHITE }}>
            Log In
          </Text>
        </Pressable>
      </View>
    );
  }

  // Render the profile header
  const renderProfileHeader = () => (
    <View>
      <Text style={{ fontFamily: "outfit-medium", fontSize: 30 }}>Profile</Text>
      <View style={{ display: "flex", alignItems: "center", marginVertical: 25 }}>
        <Image
          source={{ uri: user?.imageUrl }}
          style={{ width: 80, height: 80, borderRadius: 99 }}
        />
        <Text style={{ fontFamily: "outfit-bold", fontSize: 20, marginTop: 6 }}>
          {user?.fullName}
        </Text>
        <Text style={{ fontFamily: "outfit", fontSize: 16, color: Colors.GRAY }}>
          {user?.primaryEmailAddress?.emailAddress}
        </Text>
      </View>
    </View>
  );

  return (
    <FlatList
      data={Menu}
      ListHeaderComponent={renderProfileHeader} // Render the profile header above the list
      contentContainerStyle={{ padding: 20 }} // Add padding to the content
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => onPressMenu(item)}
          key={item.id}
          style={{
            marginVertical: 10,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: Colors.WHITE,
            padding: 10,
            borderRadius: 10,
          }}
        >
          <Ionicons
            name={item?.icon}
            size={30}
            color={Colors.PRIMARY}
            style={{
              padding: 10,
              backgroundColor: Colors.LIGHT_PRIMARY,
              borderRadius: 10,
            }}
          />
          <Text style={{ fontFamily: "outfit-medium", fontSize: 20 }}>
            {item?.name}
          </Text>
        </TouchableOpacity>
      )}
      keyExtractor={(item) => item.id.toString()} // Ensure key is a string
    />
  );
}
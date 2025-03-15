import { View, Text, FlatList, Pressable, RefreshControl } from "react-native";
import React, { useEffect, useState, useCallback } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useUser } from "@clerk/clerk-expo";
import { db } from "../../config/FirebaseConfig";
import UserItem from "../../components/Inbox/UserItem";
import Colors from "../../constants/Colors";
import { useRouter, useFocusEffect } from "expo-router"; // Import useFocusEffect

export default function Inbox() {
  const { isSignedIn, user } = useUser();
  const [userList, setUserList] = useState([]);
  const [loader, setLoader] = useState(false);
  const router = useRouter();

  // Fetch user list when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (isSignedIn) {
        GetUserList();
      }
    }, [isSignedIn, user])
  );

  const GetUserList = async () => {
    setLoader(true);
    setUserList([]);
    const q = query(
      collection(db, "Chat"),
      where("userIds", "array-contains", user?.primaryEmailAddress?.emailAddress)
    );
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      setUserList((prevList) => [...prevList, { id: doc.id, ...doc.data() }]);
    });
    setLoader(false);
  };

  const MapOtherUserList = () => {
    const list = [];
    userList.forEach((record) => {
      // Filter out the logged-in user
      const otherUser = record.users?.find(
        (u) => u?.email !== user?.primaryEmailAddress?.emailAddress
      );

      // If another user is found, add them to the list
      if (otherUser) {
        const result = {
          docId: record.id,
          ...otherUser, // Spread the properties of the other user
        };
        list.push(result);
      }
    });
    return list;
  };

  if (!isSignedIn) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
        <Text style={{ fontFamily: "outfit-medium", fontSize: 24, marginBottom: 20, textAlign: "center" }}>
          Please log in to access your inbox.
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

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <Text style={{ fontFamily: "outfit-medium", fontSize: 30 }}>Inbox</Text>
      <FlatList
        data={MapOtherUserList()}
        refreshControl={
          <RefreshControl refreshing={loader} onRefresh={GetUserList} />
        }
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", marginTop: 20 }}>
            <Text style={{ fontFamily: "outfit", fontSize: 16, color: Colors.GRAY }}>
              No messages found.
            </Text>
          </View>
        }
        contentContainerStyle={{ flexGrow: 1 }} // Ensure the list is always scrollable
        renderItem={({ item, index }) => (
          <UserItem userInfo={item} key={index} />
        )}
        keyExtractor={(item) => item.docId}
      />
    </View>
  );
}
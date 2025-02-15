import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import { db } from "../../config/FirebaseConfig";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { Link, useNavigation } from "expo-router";
import { useUser } from "@clerk/clerk-expo";
import PetListItem from "../../components/home/PetListItem";
import Colors from "../../constants/Colors";
import { MaterialIcons } from "@expo/vector-icons";

export default function UserPost() {
  const navigation = useNavigation();
  const { user } = useUser();
  const [loader, setLoader] = useState(false);
  const [userPostList, setUserPostList] = useState([]);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: "User Post",
    });
    user && GetUserPost();
  }, [user]);

  const GetUserPost = async () => {
    setLoader(true);
    setUserPostList([]);
    const q = query(
      collection(db, "Pets"),
      where("email", "==", user?.primaryEmailAddress?.emailAddress)
    );
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
      setUserPostList((prev) => [...prev, doc.data()]);
    });
    setLoader(false);
  };

  const OnDeletePost = async (docId) => {
    Alert.alert("Delete Post", "Are you sure you want to delete this post?", [
      {
        text: "Cancel",
        onPress: () => console.log("Cancel Pressed"),
        style: "cancel",
      },
      {
        text: "Delete",
        onPress: () => {
          deletePost(docId);
        },
      },
    ]);
  };

  const deletePost = async (docId) => {
    await deleteDoc(doc(db, "Pets", docId));
    GetUserPost();
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontFamily: "outfit-medium", fontSize: 30 }}>UserPost</Text>

      <View style={{ flex: 1 }}>
        <FlatList
          data={userPostList}
          numColumns={2}
          refreshing={loader}
          onRefresh={GetUserPost}
          renderItem={({ item, index }) => (
            <View>
              <PetListItem pet={item} key={index}></PetListItem>
              <Pressable
                onPress={() => OnDeletePost(item?.id)}
                style={styles.deleteButton}
              >
                <Text style={{ fontFamily: "outfit", textAlign: "center" }}>
                  Delete
                </Text>
              </Pressable>
            </View>
          )}
          ListEmptyComponent={<Text>No Post Found</Text>}
        />
      </View>

      <Link href={"/add-new-pet"} style={styles.addNewPetContainer}>
        <MaterialIcons name="pets" size={24} color={Colors.PRIMARY} />
        <Text
          style={{
            fontFamily: "outfit-medium",
            fontSize: 18,
            color: Colors.PRIMARY,
          }}
        >
          Add New Pet
        </Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  deleteButton: {
    backgroundColor: Colors.LIGHT_PRIMARY,
    padding: 5,
    borderRadius: 7,
    marginTop: 5,
    marginRight: 10,
  },

  addNewPetContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    padding: 20,
    marginTop: 20,
    textAlign: "center",
    backgroundColor: Colors.LIGHT_PRIMARY,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
    borderRadius: 15,
    borderStyle: "dashed",
    justifyContent: "center",
  },
});
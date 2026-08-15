import {
  View,
  Text, // Import Text
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView, // Imported but not used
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
import { Link, useNavigation, useRouter } from "expo-router";
import { useUser } from "@clerk/clerk-expo";
import PetListItem from "../../components/home/PetListItem";
import Colors from "../../constants/Colors";
import { MaterialIcons } from "@expo/vector-icons";
import { useTranslation } from 'react-i18next'; // Import useTranslation

export default function UserPost() {
  const { t } = useTranslation(); // Initialize useTranslation
  const navigation = useNavigation();
  const { user } = useUser();
  const [loader, setLoader] = useState(false);
  const [userPostList, setUserPostList] = useState([]);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: t('userPostHeaderTitle'), // Translate Header Title
    });
    user && GetUserPost();
  }, [user, t]); // Added t dependency

  const GetUserPost = async () => {
    setLoader(true);
    setUserPostList([]);
    const q = query(
      collection(db, "Pets"),
      where("email", "==", user?.primaryEmailAddress?.emailAddress)
    );
    const querySnapshot = await getDocs(q);

    // Store the firestore document ID along with the data
    const posts = [];
    querySnapshot.forEach((doc) => {
      posts.push({ firestoreId: doc.id, ...doc.data() });
    });
    setUserPostList(posts);
    // setUserPostList([]); // Original code cleared list after setting it, corrected above
    // querySnapshot.forEach((doc) => {
    //   setUserPostList((prev) => [...prev, doc.data()]); // Original code potentially added duplicate keys if run multiple times
    // });
    setLoader(false);
  };
  const router = useRouter();
  const OnDeletePost = (docId) => { // docId is passed directly now based on usage below
    if (!docId) {
        console.error("Cannot delete post: Missing ID");
        Alert.alert(t('errorTitle'), t('deleteErrorMissingId'));
        return;
    }
    Alert.alert(
        t('deleteAlertTitle'), // Translate Alert Title
        t('deleteAlertMessage'), // Translate Alert Message
        [
          {
            text: t('cancel'), // Translate Cancel Button
            onPress: () => console.log("Cancel Pressed"),
            style: "cancel",
          },
          {
            text: t('deleteButton'), // Translate Delete Button
            onPress: () => {
              deletePost(docId);
            },
            style: 'destructive' // Added destructive style
          },
        ]
    );
  };


  const deletePost = async (docId) => {
    setLoader(true); // Show loader during delete
    try {
        await deleteDoc(doc(db, "Pets", docId));
        await GetUserPost(); // Refresh the list after deletion
    } catch (error) {
        console.error("Error deleting post: ", error);
        Alert.alert(t('errorTitle'), t('deleteErrorFailed'));
        setLoader(false); // Ensure loader stops if delete fails
    }
    // GetUserPost already sets loader to false on completion/error
  };

  const OnEditPost = (pet) => {
    router.push({
      pathname: "/add-new-pet",
      params: pet, // Pass the whole pet object
    });
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontFamily: "outfit-medium", fontSize: 30 }}>
        {t('userPostHeaderTitle')} {/* Translate Screen Title */}
      </Text>

      <View style={{ flex: 1 }}>
        <FlatList
          data={userPostList}
          keyExtractor={(item) => item.firestoreId || item.id} // Use firestoreId or fallback to item.id
          numColumns={2}
          refreshing={loader}
          onRefresh={GetUserPost}
          renderItem={({ item, index }) => ( // Keep index if PetListItem uses it, otherwise remove
            <View>
              {/* Pass firestoreId or id if needed by PetListItem or its interactions */}
              <PetListItem pet={item} key={item.firestoreId || item.id} />
              <View style={styles.buttonContainer}>
                <Pressable
                  onPress={() => OnEditPost(item)}
                  style={[styles.button, styles.editButton]}
                >
                  <Text style={{ fontFamily: "outfit", textAlign: "center" }}>
                    {t('editButton')} {/* Translate */}
                  </Text>
                </Pressable>
                <Pressable
                  // Pass the correct ID for deletion
                  onPress={() => OnDeletePost(item?.firestoreId || item?.id)}
                  style={[styles.button, styles.deleteButton]}
                >
                  <Text style={{ fontFamily: "outfit", textAlign: "center" }}>
                    {t('deleteButton')} {/* Translate */}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text>{t('noPostsFound')}</Text>} /* Translate */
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
          {t('addNewPetLink')} {/* Translate */}
        </Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  button: {
    flex: 1,
    padding: 5,
    borderRadius: 7,
    marginRight: 10, // Keep marginRight as per original
    justifyContent: "center",
    alignItems: "center",
  },
  editButton: {
    backgroundColor: Colors.LIGHT_PRIMARY,
  },
  deleteButton: {
    backgroundColor: Colors.LIGHT_PRIMARY,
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
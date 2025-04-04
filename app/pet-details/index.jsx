import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert, // Added Alert for potential feedback
} from "react-native";
import React, { useEffect } from "react";
import {
  router,
  useLocalSearchParams,
  useNavigation,
  useRouter,
} from "expo-router";
import Colors from "../../constants/Colors";
import PetInfo from "../../components/PetDetails/PetInfo"; // Requires translation inside
import PetSubInfo from "../../components/PetDetails/PetSubInfo"; // Requires translation inside
import AboutPet from "../../components/PetDetails/AboutPet"; // Requires translation inside
import OwnerInfo from "../../components/PetDetails/OwnerInfo"; // Requires translation inside
import { useUser } from "@clerk/clerk-expo";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  setDoc,
} from "firebase/firestore";
import { db } from "../../config/FirebaseConfig";
import { useTranslation } from 'react-i18next'; // Import useTranslation

export default function PetDetails() {
  const { t } = useTranslation(); // Initialize useTranslation
  const pet = useLocalSearchParams();
  const navigation = useNavigation();
  const { isSignedIn, user } = useUser();
  const router = useRouter(); // Use useRouter from expo-router

  useEffect(() => {
    navigation.setOptions({
      headerTransparent: true,
      headerTitle: "",
      headerTintColor: Colors.PRIMARY, // Ensure back button is visible
    });
  }, [navigation]);

  const InitiateChat = async () => {
    if (!isSignedIn) {
      
      router.push("/login"); // Redirect to login screen
      return;
    }

     // Prevent initiating chat with oneself
     if (user?.primaryEmailAddress?.emailAddress === pet?.email) {
        
         return;
     }


    // Validate necessary user and pet data
    const userEmail = user?.primaryEmailAddress?.emailAddress;
    const petOwnerEmail = pet?.email;

    if (!userEmail || !petOwnerEmail) {
        console.error("User email or pet owner email is missing.");
        
        return;
    }


    const docId1 = userEmail + "_" + petOwnerEmail;
    const docId2 = petOwnerEmail + "_" + userEmail;

    try {
        const q = query(
          collection(db, "Chat"),
          where("id", "in", [docId1, docId2])
        );
        const querySnapshot = await getDocs(q);

        let existingChatId = null;
        querySnapshot.forEach((doc) => {
          existingChatId = doc.id; // Get the ID of the existing chat
        });

        if (existingChatId) {
          // Chat already exists, navigate to it
          router.push({ pathname: "/chat", params: { id: existingChatId } });
        } else {
          // Chat doesn't exist, create it
          const newChatData = {
            id: docId1, // Use consistent ID format
            users: [
              {
                email: userEmail,
                imageUrl: user?.imageUrl || null,
                name: user?.fullName || 'User', // Provide fallback name
              },
              {
                email: petOwnerEmail,
                imageUrl: pet?.userImage || null, // Pet owner's image from pet details
                name: pet?.username || 'Owner', // Pet owner's name from pet details
              },
            ],
            userIds: [userEmail, petOwnerEmail], // Store emails for querying
            createdAt: new Date(), // Add timestamp for creation (optional)
          };
          await setDoc(doc(db, "Chat", docId1), newChatData);
          // Navigate to the newly created chat
          router.push({ pathname: "/chat", params: { id: docId1 } });
        }
    } catch (error) {
        console.error("Error initiating chat:", error);
        
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={{ flex: 1 }}>
        {/* These components need their own internal translations */}
        <PetInfo pet={pet}></PetInfo>
        <PetSubInfo pet={pet}> </PetSubInfo>
        <AboutPet pet={pet}></AboutPet>
        <OwnerInfo pet={pet}></OwnerInfo>
        <View
          style={{
            height: 90, // Increased height to avoid overlap with button
          }}
        ></View>
      </ScrollView>
      {/* Only show Adopt button if the logged-in user is NOT the owner */}
      {user?.primaryEmailAddress?.emailAddress !== pet?.email && (
        <View style={styles?.bottomContainer}>
            <TouchableOpacity onPress={InitiateChat} style={styles?.adoptBtn}>
            <Text
                style={{
                textAlign: "center",
                fontFamily: "outfit-medium",
                fontSize: 20,
                color: Colors.WHITE // Added text color for visibility
                }}
            >
                {t('adoptMeButton')} {/* Translate Button Text */}
            </Text>
            </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  adoptBtn: {
    padding: 15,
    backgroundColor: Colors.PRIMARY,
    // Removed borderRadius if it should be full width
    // borderRadius: 10,
    margin: 10, // Add margin for spacing from edges/bottom
    borderRadius: 10, // Added border radius back
  },
  bottomContainer: {
    position: "absolute",
    width: "100%",
    bottom: 0,
    backgroundColor: Colors.WHITE, // Add background to prevent content showing through
    borderTopWidth: 1, // Optional: Add a separator line
    borderTopColor: Colors.LIGHT_GRAY, // Optional: Separator color
    paddingBottom: 10, // Add padding at the bottom if needed
  },
});
import { View, Text } from "react-native";
import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useNavigation } from "expo-router";
import {
  getDoc,
  doc,
  collection,
  addDoc,
  onSnapshot,
  query, // Import query
  orderBy, // Import orderBy
} from "firebase/firestore";
import { db } from "../../config/FirebaseConfig";
import { useUser } from "@clerk/clerk-expo";
import { GiftedChat, Bubble } from "react-native-gifted-chat";
import { useTranslation } from 'react-i18next'; // Import useTranslation


export default function ChatScreen() {
  const { t } = useTranslation(); // Initialize useTranslation
  const params = useLocalSearchParams();
  const navigation = useNavigation();
  const { user } = useUser();
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    GetUserDetails();
    const q = query(
      collection(db, "Chat", params?.id, "Messages"),
      orderBy("createdAt", "desc") // Order messages by creation time descending
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messageData = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          _id: doc.id,
          text: data.text,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt), // Convert Firestore Timestamp to Date object
          user: data.user,
        };
      });
      setMessages(messageData);
    });
    return () => unsubscribe();
  }, [params?.id]); // Depend on params.id

  const GetUserDetails = async () => {
    if (!params?.id) return; // Guard against missing params.id
    try {
      const docRef = doc(db, "Chat", params.id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const result = docSnap.data();
        const otherUser = result?.users?.find( // Use find instead of filter for single result
          (item) => item.email !== user?.primaryEmailAddress?.emailAddress
        );
        navigation.setOptions({
          headerTitle: otherUser?.name || t('defaultChatTitle'), // Translate default title
        });
      } else {
        console.log("No such chat document!");
        navigation.setOptions({ headerTitle: t('defaultChatTitle') }); // Use default title if chat not found
      }
    } catch (error) {
      console.error("Error fetching chat details:", error);
      navigation.setOptions({ headerTitle: t('defaultChatTitle') }); // Use default title on error
    }
  };

  const onSend = async (newMessages = []) => {
    if (!params?.id) return; // Guard against missing params.id

    const messageToSend = {
      ...newMessages[0],
      createdAt: new Date(), // Use client-side Date object
      // Optionally add serverTimestamp if preferred and handle conversion on read
      // createdAt: serverTimestamp(),
    };

    // Optimistically update UI first
    setMessages((previousMessages) =>
      GiftedChat.append(previousMessages, newMessages)
    );

    try {
      await addDoc(
        collection(db, "Chat", params.id, "Messages"),
        messageToSend
      );
    } catch (error) {
        console.error("Error sending message:", error);
        // Optionally: revert optimistic update or show error to user
    }
  };

  const renderBubble = (props) => {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: {
            backgroundColor: "#007AFF",
          },
          left: {
            backgroundColor: "#E5E5EA",
          },
        }}
        textStyle={{
          right: {
            color: "#fff",
          },
          left: {
            color: "#000",
          },
        }}
      />
    );
  };

  return (
    <GiftedChat
      messages={messages}
      onSend={(messages) => onSend(messages)}
      showUserAvatar={true}
      renderBubble={renderBubble}
      user={{
        _id: user?.primaryEmailAddress?.emailAddress, // Ensure this is unique and stable
        name: user?.fullName,
        avatar: user?.imageUrl,
      }}
      // Optionally add placeholder translation if GiftedChat supports it
      // textInputProps={{ placeholder: t('typeMessagePlaceholder') }}
    />
  );
}
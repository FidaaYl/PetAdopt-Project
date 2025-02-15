import { View, Text } from "react-native";
import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useNavigation } from "expo-router";
import {
  getDoc,
  doc,
  collection,
  addDoc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../../config/FirebaseConfig";
import { useUser } from "@clerk/clerk-expo";
import { GiftedChat, Bubble } from "react-native-gifted-chat";

export default function ChatScreen() {
  const params = useLocalSearchParams();
  const navigation = useNavigation();
  const { user } = useUser();
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    GetUserDetails();
    const unsubscribe = onSnapshot(
      collection(db, "Chat", params?.id, "Messages"),
      (snapshot) => {
        const messageData = snapshot.docs.map((doc) => ({
          _id: doc.id,
          ...doc.data(),
          createdAt: new Date(doc.data().createdAt),
        }));

        // Sort messages in descending order (newest first)
        const sortedMessages = messageData.sort(
          (a, b) => b.createdAt - a.createdAt
        );

        setMessages(sortedMessages);
      }
    );
    return () => unsubscribe();
  }, []);

  const GetUserDetails = async () => {
    const docRef = doc(db, "Chat", params?.id);
    const docSnap = await getDoc(docRef);
    const result = docSnap.data();

    const otherUser = result?.users.filter(
      (item) => item.email !== user?.primaryEmailAddress?.emailAddress
    );

    navigation.setOptions({
      headerTitle: otherUser[0]?.name || "Chat",
    });
  };

  const onSend = async (newMessage) => {
    setMessages((previousMessage) =>
      GiftedChat.append(previousMessage, newMessage)
    );
    const messageToSend = {
      ...newMessage[0],
      createdAt: Date.now(),
    };
    await addDoc(collection(db, "Chat", params.id, "Messages"), messageToSend);
  };

  const renderBubble = (props) => {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: {
            backgroundColor: "#007AFF", // iOS blue
          },
          left: {
            backgroundColor: "#E5E5EA", // Light grey for received messages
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
      renderBubble={renderBubble} // Apply custom bubble styling
      user={{
        _id: user?.primaryEmailAddress?.emailAddress, // Use Clerk's user ID instead of email
        name: user?.fullName,
        avatar: user?.imageUrl,
      }}
    />
  );
}

import { View, Text, Image } from "react-native";
import React from "react";
import Colors from "../../constants/Colors";
import { Link } from "expo-router";

export default function UserItem({ userInfo }) {
  
  return (
    <Link href={"/chat?id=" + userInfo.docId}
    style={{ marginBottom: 20 , display: "flex",
      flexDirection: "row",gap: 30}}>
      <View
        style={{
          marginBottom: 10,
          display: "flex",
          flexDirection: "row",
          gap: 10,
          alignItems: "center",
        }}
      >
        <Image
          source={{ uri: userInfo?.imageUrl }}
          style={{
            width: 40,
            height: 40,
            borderRadius: 99,
          }}
        ></Image>
        <Text
          style={{
            fontFamily: "outfit",
            fontSize: 20,
          }}
        >
          {userInfo?.name}
        </Text>
      </View>
      
    </Link>
  );
}

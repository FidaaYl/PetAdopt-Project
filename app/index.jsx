import { useUser } from "@clerk/clerk-expo";
import { Link, Redirect, useRootNavigationState } from "expo-router";
import { useEffect } from "react";
import { Text, View } from "react-native";

export default function Index() {
  const{user}=useUser();
  return (
    <View
      style={{
        flex: 1,
        
      }}
    >
     <Text>hello world</Text>
      {user?
      <Redirect href={'/(tabs)/home'} > </Redirect>
      :<Redirect href={'/login'}> </Redirect>}
    
    </View>
  );
}

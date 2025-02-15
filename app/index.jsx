import { useUser } from "@clerk/clerk-expo";
import { Redirect, useRootNavigationState } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { isLoaded, user } = useUser(); // Use isLoaded to check if Clerk is ready
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
   
    if (rootNavigationState.key) {
      setIsNavigationReady(true);
    }
  }, [rootNavigationState]);


  if (!isLoaded || !isNavigationReady) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  
  return (
    <View style={{ flex: 1 }}>
      {user ? (
        
        <Redirect href={'/(tabs)/home'} />
      ) : (
        
        <Redirect href={'/(tabs)/home'} />
      )}
    </View>
  );
}
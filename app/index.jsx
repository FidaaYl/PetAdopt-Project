import { useUser } from "@clerk/clerk-expo";
import { Redirect, useRootNavigationState } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { isLoaded, user } = useUser(); 
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    // Only update if not already set and navigation is ready
    if (rootNavigationState?.key && !isNavigationReady) {
      setIsNavigationReady(true);
    }
  }, [rootNavigationState, isNavigationReady]);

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
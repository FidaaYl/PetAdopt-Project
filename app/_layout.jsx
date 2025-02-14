import { Stack } from "expo-router";
import { useFonts} from "expo-font";
import { ClerkProvider, ClerkLoaded } from '@clerk/clerk-expo'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import { tokenCache } from './../constants/Cache.ts'

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY
  useFonts({
    'outfit':require('./../assets/fonts/Outfit-Regular.ttf'),
    'outfit-medium':require('./../assets/fonts/Outfit-Medium.ttf'),
    'outfit-bold':require('./../assets/fonts/Outfit-Bold.ttf')

  })
  return(
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
    <Stack>
      <Stack.Screen name="index" options={{headerShown:false}}/>
      <Stack.Screen name="(tabs)" options={{headerShown:false}}/>
      <Stack.Screen name="login/index" options={{headerShown:false}}/>
    </Stack>
    </ClerkProvider>
      
  );

}

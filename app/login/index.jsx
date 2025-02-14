import { View, Text, Image, Pressable } from 'react-native'
import Colors from './../../constants/Colors'
import * as WebBrowser from 'expo-web-browser'
import { useOAuth, useSSO } from '@clerk/clerk-expo'
import React, { useCallback, useEffect } from 'react'
import * as Linking from 'expo-linking'
export const useWarmUpBrowser = () => {
    useEffect(() => {
      // Preloads the browser for Android devices to reduce authentication load time
      // See: https://docs.expo.dev/guides/authentication/#improving-user-experience
      void WebBrowser.warmUpAsync()
      return () => {
        // Cleanup: closes browser when component unmounts
        void WebBrowser.coolDownAsync()
      }
    }, [])
  }
  
  // Handle any pending authentication sessions
  WebBrowser.maybeCompleteAuthSession()
export default function LoginScreen() {
    useWarmUpBrowser();
    const { startOAuthFlow } = useOAuth({ strategy: 'oauth_google' })
        const onPress = useCallback(async () => {
        try {
          // Start the authentication process by calling `startSSOFlow()`
          const { createdSessionId, signIn, signUp, setActive } = await startOAuthFlow({
            redirectUrl: Linking.createURL('/(tabs)/home', { scheme: 'myapp' }),
          })
          // If sign in was successful, set the active session
          if (createdSessionId) {
            setActive({ session: createdSessionId })
         
          } else {
            // If there is no `createdSessionId`,
            // there are missing requirements, such as MFA
            // Use the `signIn` or `signUp` returned from `startSSOFlow`
            // to handle next steps
          }
        } catch (err) {
          // See https://clerk.com/docs/custom-flows/error-handling
          // for more info on error handling
          console.error(JSON.stringify(err, null, 2))
        }
      }, [])
    

  return (
    <View style={{
        backgroundColor:Colors.WHITE,
        height: '100%'
    }}>
        <Image source={require('./../../assets/images/pett-removebg-preview.png')}
        style={{width: '100%', height: '500'}} /> 
    <View style={{
       padding: 20,
       display: 'flex',
       alignItems : 'center'
    }}>
        <Text style={{
            fontFamily: 'outfit-bold',
            fontSize: 30,
            textAlign: 'center'        }}> Meet your new pet !</Text>
            <Text style={{fontFamily: 'outfit',
            fontSize: 18,
            textAlign: 'center',
            color: Colors.GRAY }} >
            Let's start a new journey together with your new pet !</Text>
            <Pressable 
            onPress={onPress}
            style={{
                padding: 14,
                marginTop: 100,
                backgroundColor: Colors.PRIMARY,
                width: '100%',
                borderRadius: 14
            }} >
                
                <Text style={{ fontFamily: 'outfit-medium',
                    fontSize: 20,
                    textAlign: 'center',
                    color: 'white'
                }}>
                    Get Started 
                </Text>
            </Pressable>
            
    </View>
    </View>
  )
}
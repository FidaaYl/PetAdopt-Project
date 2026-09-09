import { View, StyleSheet, Animated, TouchableWithoutFeedback, Text } from "react-native";
import React, { useRef } from "react";
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../../constants/Colors";
import { TouchableOpacity } from "react-native-gesture-handler";
import { useNavigation, useRouter } from "expo-router";
import { useTranslation } from 'react-i18next'; 

export default function TabLayout() {
  const navigation = useNavigation();
  const router = useRouter();
  const { t } = useTranslation();
  
  // Animation for the central button
  const animatedValue = useRef(new Animated.Value(1)).current;
  const pulseAnimation = useRef(new Animated.Value(1)).current;
  
  // Enhanced pulse animation for more attention
  React.useEffect(() => {
    const startPulse = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 1.05, // Reduced pulse for cleaner look
            duration: 2000, // Slower, more subtle animation
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    
    const timer = setTimeout(startPulse, 1000);
    return () => clearTimeout(timer);
  }, []);
  
  // Enhanced button animation function
  const animateButton = () => {
    // Stop pulse animation temporarily
    pulseAnimation.stopAnimation();
    
    // Enhanced animation with more pronounced effect
    Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 0.9, // Slightly less pronounced for cleaner feel
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValue, {
        toValue: 1,
        friction: 3, // Slightly more controlled spring
        tension: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Restart pulse after interaction
      setTimeout(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnimation, {
              toValue: 1.05, // Reduced pulse for cleaner look
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnimation, {
              toValue: 1,
              duration: 2000,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }, 3000);
    });
    
    // FIXED: Corrected navigation path - removed 'app/' prefix
    router.push("/add-new-pet");
  };

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors.PRIMARY,
          headerLeft: () => (
            <TouchableOpacity 
              onPress={() => navigation.openDrawer()}
              style={{ marginLeft: 15 }}
            >
              <Ionicons name="menu" size={24} color={Colors.PRIMARY} />
            </TouchableOpacity>
          ),
          headerStyle: {
            backgroundColor: '#fff',
          },
          headerTitleStyle: {
            fontFamily: 'outfit-medium',
          },
          tabBarStyle: {
            height: 80, // Increased height to accommodate floating button
            paddingBottom: 10,
            paddingTop: 10,
            backgroundColor: '#fff',
            borderTopWidth: 1,
            borderTopColor: '#f0f0f0',
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
          },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: t('tabHome'),
            headerShown: true,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="discover"
          options={{
            title: t('tabDiscover'),
            headerShown: true,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="paw" size={size} color={color} />
            ),
          }}
        />
        {/* Enhanced central Add Pet button */}
        <Tabs.Screen
          name="add-pet-placeholder"
          options={{
            title: "",
            tabBarButton: () => (
              <TouchableWithoutFeedback onPress={animateButton}>
                <View style={styles.addButtonContainer}>
                  {/* Enhanced glow effect background */}
                  <Animated.View 
                    style={[
                      styles.glowEffect,
                      { 
                        transform: [
                          { scale: Animated.multiply(pulseAnimation, 1.2) }
                        ],
                        opacity: pulseAnimation.interpolate({
                          inputRange: [1, 1.05],
                          outputRange: [0.15, 0.3], // Subtle glow for clean look
                        })
                      }
                    ]}
                  />
                  
                  {/* Main floating button */}
                  <Animated.View 
                    style={[
                      styles.addButton,
                      { 
                        transform: [
                          { scale: Animated.multiply(animatedValue, pulseAnimation) }
                        ] 
                      }
                    ]}
                  >
                    {/* Icon container with clean styling */}
                    <View style={styles.iconContainer}>
                      <Ionicons name="paw" size={24} color="#fff" style={styles.mainIcon} />
                      <View style={styles.plusIconContainer}>
                        <Ionicons name="add" size={14} color="#fff" />
                      </View>
                    </View>
                  </Animated.View>
                  
                  {/* Enhanced label */}
                  <View style={styles.labelContainer}>
                    <Text style={styles.buttonLabel}>{t('add Pet') || 'Add Pet'}</Text>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            ),
          }}
        />
        <Tabs.Screen
          name="inbox"
          options={{
            title: t('tabInbox'),
            headerShown: true,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="chatbubble" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="tailtalks"
          options={{
            title: t('tabTailTalks'),
            headerShown: true,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="megaphone" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  addButtonContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'flex-end', // Align to bottom for proper floating effect
    height: 80,
    width: 90,
    paddingBottom: 15, // Space from bottom of tab bar
  },
  glowEffect: {
    position: 'absolute',
    bottom: 40, // Positioned above the tab bar
    backgroundColor: '#8A2BE2',
    height: 70,
    width: 70,
    borderRadius: 35,
    opacity: 0.2, // Reduced for cleaner look
  },
  addButton: {
    backgroundColor: '#8A2BE2', // Clean solid color - no gradient
    height: 66,
    width: 66,
    borderRadius: 33,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8, // Elevate above the tab bar
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8, // Stronger shadow for floating effect
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 20, // High elevation for floating effect
    borderWidth: 4, // Thicker border for more prominence
    borderColor: '#fff',
    position: 'relative',
  },
  gradientOverlay: {
    // Removed gradient overlay for clean solid color
    display: 'none',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  mainIcon: {
    marginBottom: 2,
  },
  plusIconContainer: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    padding: 2,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 8,
  },
  shineEffect: {
    // Removed shine effect for cleaner look
    display: 'none',
  },
  labelContainer: {
    marginTop: 4,
  },
  buttonLabel: {
    fontSize: 12,
    fontFamily: 'outfit',
    color: Colors.PRIMARY,
    fontWeight: '600',
    textAlign: 'center',
  },
});
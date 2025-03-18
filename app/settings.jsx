import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import React from 'react';
import { Stack } from 'expo-router';
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../constants/Colors";

export default function Settings() {
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Settings',
          headerTitleStyle: {
            fontFamily: 'outfit-medium',
          },
        }}
      />
      <ScrollView>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.option}>
            <Ionicons name="person" size={22} color={Colors.PRIMARY} />
            <Text style={styles.optionText}>Profile Settings</Text>
          </View>
          <View style={styles.option}>
            <Ionicons name="notifications" size={22} color={Colors.PRIMARY} />
            <Text style={styles.optionText}>Notifications</Text>
          </View>
          <View style={styles.option}>
            <Ionicons name="lock-closed" size={22} color={Colors.PRIMARY} />
            <Text style={styles.optionText}>Privacy</Text>
          </View>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.option}>
            <Ionicons name="color-palette" size={22} color={Colors.PRIMARY} />
            <Text style={styles.optionText}>Theme</Text>
          </View>
          <View style={styles.option}>
            <Ionicons name="globe" size={22} color={Colors.PRIMARY} />
            <Text style={styles.optionText}>Language</Text>
          </View>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Other</Text>
          <View style={styles.option}>
            <Ionicons name="log-out" size={22} color="#FF3B30" />
            <Text style={[styles.optionText, {color: '#FF3B30'}]}>Log Out</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  section: {
    backgroundColor: '#fff',
    marginBottom: 20,
    padding: 15,
    borderRadius: 8,
    marginHorizontal: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontFamily: 'outfit-bold',
    fontSize: 18,
    marginBottom: 15,
    color: '#333',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionText: {
    fontFamily: 'outfit',
    fontSize: 16,
    marginLeft: 15,
    color: '#333',
  },
});
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Image } from 'react-native';
import React from 'react';
import { Stack } from 'expo-router';
import Colors from "../../../constants/Colors";

export default function About() {
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'About',
          headerTitleStyle: {
            fontFamily: 'outfit-medium',
          },
        }}
      />
      <ScrollView>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>MyApp</Text>
          </View>
          <Text style={styles.version}>Version 1.0.0</Text>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Us</Text>
          <Text style={styles.paragraph}>
            Welcome to MyApp, your go-to solution for ... We are dedicated to providing you with the best experience possible.
          </Text>
          <Text style={styles.paragraph}>
            Our mission is to ... Founded in 2025, we've been working tirelessly to bring you innovative features and a seamless user experience.
          </Text>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Team</Text>
          <Text style={styles.paragraph}>
            We are a dedicated team of professionals passionate about creating amazing mobile experiences. Our diverse team brings together expertise in design, development, and user experience.
          </Text>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal Information</Text>
          <View style={styles.legalItem}>
            <Text style={styles.legalText}>Terms of Service</Text>
          </View>
          <View style={styles.legalItem}>
            <Text style={styles.legalText}>Privacy Policy</Text>
          </View>
          <View style={styles.legalItem}>
            <Text style={styles.legalText}>Licenses</Text>
          </View>
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 MyApp. All rights reserved.</Text>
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
  header: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#fff',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  logoText: {
    fontFamily: 'outfit-bold',
    fontSize: 24,
    color: '#fff',
  },
  version: {
    fontFamily: 'outfit',
    fontSize: 16,
    color: '#666',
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
  paragraph: {
    fontFamily: 'outfit',
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginBottom: 15,
  },
  legalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  legalText: {
    fontFamily: 'outfit',
    fontSize: 16,
    color: Colors.PRIMARY,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontFamily: 'outfit',
    fontSize: 14,
    color: '#999',
  },
});
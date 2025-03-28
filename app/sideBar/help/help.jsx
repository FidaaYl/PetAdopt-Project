import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import React from 'react';
import { Stack } from 'expo-router';
import Ionicons from "@expo/vector-icons/Ionicons";
import Colors from "../../../constants/Colors";

export default function Help() {
  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Help & Support',
          headerTitleStyle: {
            fontFamily: 'outfit-medium',
          },
        }}
      />
      <ScrollView>
        <View style={styles.header}>
          <Ionicons name="help-circle" size={60} color={Colors.PRIMARY} />
          <Text style={styles.headerTitle}>How can we help you?</Text>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          <TouchableOpacity style={styles.faqItem}>
            <Text style={styles.faqText}>How do I create an account?</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.faqItem}>
            <Text style={styles.faqText}>How to reset my password?</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.faqItem}>
            <Text style={styles.faqText}>How to update my profile?</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.faqItem}>
            <Text style={styles.faqText}>Payment methods</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          <TouchableOpacity style={styles.contactItem}>
            <Ionicons name="mail" size={22} color={Colors.PRIMARY} />
            <Text style={styles.contactText}>support@example.com</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.contactItem}>
            <Ionicons name="call" size={22} color={Colors.PRIMARY} />
            <Text style={styles.contactText}>+213 (123) 456-7890</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.contactItem}>
            <Ionicons name="chatbubbles" size={22} color={Colors.PRIMARY} />
            <Text style={styles.contactText}>Live Chat</Text>
          </TouchableOpacity>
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
    padding: 20,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontFamily: 'outfit-bold',
    fontSize: 22,
    marginTop: 10,
    color: '#333',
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
  faqItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  faqText: {
    fontFamily: 'outfit',
    fontSize: 16,
    color: '#333',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contactText: {
    fontFamily: 'outfit',
    fontSize: 16,
    marginLeft: 15,
    color: '#333',
  },
});
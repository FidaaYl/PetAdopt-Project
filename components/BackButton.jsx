import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors'; // Adjust path if needed

const BackButton = ({ color = Colors.PRIMARY }) => {
    const router = useRouter();

    return (
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={color} />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        paddingHorizontal: 10,
    },
});

export default BackButton;
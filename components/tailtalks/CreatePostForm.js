import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import { useUser } from "@clerk/clerk-expo";
import * as ImagePicker from "expo-image-picker";
import { db, storage } from "../../config/FirebaseConfig";
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const CreatePostForm = ({ editPost = null, onSuccess, onCancel }) => {
  const { user } = useUser();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editPost) {
      setContent(editPost.content || "");
      setImage(editPost.imageUrl || null);
    }
  }, [editPost]);

  const pickImage = async () => {
    let { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permissions to upload an image.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      
      const timestamp = Date.now();
      const filename = `posts/${user.id}/${timestamp}.jpg`;
      const storageRef = ref(storage, filename);
      
      // Upload the image
      const snapshot = await uploadBytes(storageRef, blob);
      
      // Get the download URL
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error("Error uploading image:", error);
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !image) {
      Alert.alert("Error", "Please add some text or an image to your post");
      return;
    }

    setLoading(true);
    try {
      let imageUrl = null;
      
      if (image && !image.startsWith("https://")) {
        // Upload new image if it's a local URI
        imageUrl = await uploadImage(image);
      } else if (image) {
        // Keep existing image URL
        imageUrl = image;
      }
      
      const postData = {
        content,
        userName: user.fullName || user.primaryEmailAddress?.emailAddress,
        userEmail: user.primaryEmailAddress?.emailAddress,
        createdAt: serverTimestamp(),
        comments: [],
        likesCount: 0,
        likedBy: [],
      };

      // Add imageUrl to postData if it exists
      if (imageUrl) {
        postData.imageUrl = imageUrl;
      }

      if (editPost) {
        // Update existing post
        const postRef = doc(db, "TailTalks", editPost.id);
        await updateDoc(postRef, {
          ...postData,
          updatedAt: serverTimestamp(),
        });
      } else {
        // Create new post
        await addDoc(collection(db, "TailTalks"), postData);
      }
      
      setContent("");
      setImage(null);
      onSuccess();
    } catch (error) {
      console.error("Error saving post:", error);
      Alert.alert("Error", `Failed to save post: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {editPost ? "Edit Your Post" : "Create a New Post"}
      </Text>
      
      <TextInput
        style={styles.input}
        placeholder="Share your pet adoption experience..."
        value={content}
        onChangeText={setContent}
        multiline
      />
      
      {image && (
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: image }} style={styles.imagePreview} />
          <TouchableOpacity
            style={styles.removeImageButton}
            onPress={removeImage}
          >
            <MaterialIcons name="close" size={20} color="white" />
          </TouchableOpacity>
        </View>
      )}
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.imageButton}
          onPress={pickImage}
        >
          <MaterialIcons name="photo-camera" size={24} color={Colors.PRIMARY} />
          <Text style={styles.imageButtonText}>Add Photo</Text>
        </TouchableOpacity>
        
        <View style={styles.actionButtons}>
          {editPost && (
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[styles.button, styles.submitButton]}
            onPress={handleSubmit}
            disabled={loading || (!content.trim() && !image)}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text style={styles.submitButtonText}>
                {editPost ? "Update" : "Post"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.LIGHT_PRIMARY,
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  title: {
    fontFamily: "outfit-medium",
    fontSize: 18,
    marginBottom: 10,
    color: Colors.PRIMARY,
  },
  input: {
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    padding: 10,
    fontFamily: "outfit",
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 10,
  },
  imagePreviewContainer: {
    position: "relative",
    marginBottom: 15,
  },
  imagePreview: {
    width: "100%",
    height: 200,
    borderRadius: 10,
  },
  removeImageButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  imageButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  imageButtonText: {
    marginLeft: 5,
    fontFamily: "outfit",
    color: Colors.PRIMARY,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 10,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  submitButton: {
    backgroundColor: Colors.PRIMARY,
  },
  submitButtonText: {
    color: Colors.WHITE,
    fontFamily: "outfit-medium",
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: Colors.WHITE,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  cancelButtonText: {
    color: Colors.PRIMARY,
    fontFamily: "outfit-medium",
    fontSize: 16,
  },
});

export default CreatePostForm;
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl, 
} from "react-native";
import React, { useEffect, useState } from "react";
import { useNavigation, useRouter } from "expo-router";
import { useUser } from "@clerk/clerk-expo";
import { MaterialIcons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import { db } from "../../config/FirebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
  arrayUnion,
} from "firebase/firestore";
import { useTranslation } from 'react-i18next'; 

export default function TailTalks() {
  const { t } = useTranslation(); 
  const navigation = useNavigation();
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState("");
  const [commentText, setCommentText] = useState("");
  const [activeCommentPost, setActiveCommentPost] = useState(null);

  useEffect(() => {
    if (isSignedIn) {
      fetchPosts();
    }
    // Add cleanup function or dependency array if navigation setup is needed
    // Example: Set options in navigation header
    // navigation.setOptions({ title: t('tailTalksTitle') });
  }, [isSignedIn, navigation, t]); // Added t and navigation dependencies

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "TailTalks"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);

      const postList = [];
      querySnapshot.forEach((doc) => {
        postList.push({ id: doc.id, ...doc.data() });
      });

      setPosts(postList);
    } catch (error) {
      console.error("Error fetching posts:", error);
      // Optionally: Show a translated error message to the user
    } finally {
      setLoading(false);
    }
  };

  const handleAddPost = async () => {
    if (!newPost.trim() || !user) return;

    setLoading(true);
    try {
      await addDoc(collection(db, "TailTalks"), {
        content: newPost,
        userName: user.fullName || user.primaryEmailAddress?.emailAddress,
        userEmail: user.primaryEmailAddress?.emailAddress,
        createdAt: serverTimestamp(),
        comments: [],
      });

      setNewPost("");
      fetchPosts(); // Refetch posts after adding a new one
    } catch (error) {
      console.error("Error adding post:", error);
      // Optionally: Show a translated error message
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (postId) => {
    if (!commentText.trim() || !user) return;

    // Prevent double submission while loading
    if (loading) return;

    setLoading(true);
    try {
      const postRef = doc(db, "TailTalks", postId);
      await updateDoc(postRef, {
        comments: arrayUnion({
          content: commentText,
          userName: user.fullName || user.primaryEmailAddress?.emailAddress,
          userEmail: user.primaryEmailAddress?.emailAddress,
          createdAt: new Date().toISOString(), // Use ISO string for consistency
        }),
      });

      setCommentText("");
      setActiveCommentPost(null); // Close comment section after posting
      fetchPosts(); // Refetch to show the new comment
    } catch (error) {
      console.error("Error adding comment:", error);
      // Optionally: Show a translated error message
    } finally {
      setLoading(false);
    }
  };

  const renderPost = ({ item }) => {
    const isCommentActive = activeCommentPost === item.id;
    const commentCount = item.comments?.length || 0;

    return (
      <View style={styles.postContainer}>
        <View style={styles.postHeader}>
          <MaterialIcons name="person" size={24} color={Colors.PRIMARY} />
          {/* User name - usually not translated unless it's a generic placeholder */}
          <Text style={styles.userName}>{item.userName}</Text>
        </View>

        {/* Post content - fetched from DB, not translated */}
        <Text style={styles.postContent}>{item.content}</Text>

        <View style={styles.postFooter}>
          <TouchableOpacity
            style={styles.commentButton}
            onPress={() =>
              setActiveCommentPost(isCommentActive ? null : item.id)
            }
          >
            <MaterialIcons
              name="chat-bubble-outline"
              size={20}
              color={Colors.PRIMARY}
            />
            {/* Comment Count - uses pluralization */}
            <Text style={styles.commentButtonText}>
              {t('commentsCount', { count: commentCount })}
            </Text>
          </TouchableOpacity>
          {/* Add Like button or other actions here if needed */}
        </View>

        {/* Comment Section */}
        {isCommentActive && (
          <View style={styles.commentSection}>
            <View style={styles.commentInputContainer}>
              <TextInput
                style={styles.commentInput}
                placeholder={t('addCommentPlaceholder')} // Translate placeholder
                value={commentText}
                onChangeText={setCommentText}
                multiline
                placeholderTextColor={Colors.GRAY} // Explicitly set placeholder color
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={() => handleAddComment(item.id)}
                disabled={loading || !commentText.trim()} // Disable if loading or empty
              >
                <MaterialIcons name="send" size={20} color={Colors.WHITE} />
              </TouchableOpacity>
            </View>

            {/* Render Comments */}
            {item.comments && item.comments.length > 0 ? (
              <FlatList
                data={[...item.comments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))} // Sort comments by date descending
                keyExtractor={(_, index) => index.toString()} // Use index or a unique comment ID if available
                renderItem={({ item: comment }) => (
                  <View style={styles.commentItem}>
                    <View style={styles.commentHeader}>
                      <MaterialIcons
                        name="person"
                        size={16}
                        color={Colors.PRIMARY}
                      />
                      {/* Comment user name - not translated */}
                      <Text style={styles.commentUserName}>
                        {comment.userName}
                      </Text>
                      {/* Optionally add comment timestamp here */}
                    </View>
                    {/* Comment content - not translated */}
                    <Text style={styles.commentContent}>{comment.content}</Text>
                  </View>
                )}
              />
            ) : (
              // No comments text
              <Text style={styles.noCommentsText}>{t('noCommentsYet')}</Text>
            )}
          </View>
        )}
      </View>
    );
  };

  // Check if user is signed in, display login screen if not
  if (!isSignedIn) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
          backgroundColor: Colors.WHITE // Added background color
        }}
      >
        {/* Login Prompt */}
        <Text
          style={{
            fontFamily: "outfit-medium",
            fontSize: 24,
            marginBottom: 20,
            textAlign: "center",
            color: Colors.DARK_GRAY // Added text color
          }}
        >
          {t('tailTalksLoginPrompt')}
        </Text>
        <Pressable
          onPress={() => router.push("/login")} // Ensure '/login' route exists
          style={{
            backgroundColor: Colors.PRIMARY,
            paddingVertical: 12, // Adjusted padding
            paddingHorizontal: 15,
            borderRadius: 10,
            width: "80%", // Adjusted width
            alignItems: "center",
          }}
        >
          {/* Login Button Text */}
          <Text
            style={{
              fontFamily: "outfit-medium",
              fontSize: 18,
              color: Colors.WHITE,
            }}
          >
            {t('logIn')}
          </Text>
        </Pressable>
      </View>
    );
  }

  // Main view when signed in
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.WHITE }} // Added background color
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0} // Adjust offset if needed
    >
      <View style={styles.container}>
        {/* New Post Input Area */}
        <View style={styles.newPostContainer}>
          <TextInput
            style={styles.newPostInput}
            placeholder={t('newPostPlaceholder')} // Translate placeholder
            value={newPost}
            onChangeText={setNewPost}
            multiline
            placeholderTextColor={Colors.GRAY} // Explicitly set placeholder color
          />
          <TouchableOpacity
            style={[styles.postButton, (!newPost.trim() || loading) && styles.disabledButton]} // Style disabled state
            onPress={handleAddPost}
            disabled={!newPost.trim() || loading} // Disable if empty or loading
          >
            {/* Post Button Text */}
            <Text style={styles.postButtonText}>{t('postButtonText')}</Text>
          </TouchableOpacity>
        </View>

        {/* Loading Indicator or Post List */}
        {loading && !posts.length ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.PRIMARY} />
            {/* Optionally add loading text */}
            {/* <Text style={styles.loadingText}>{t('loadingPosts')}</Text> */}
          </View>
        ) : (
          <FlatList
            data={posts}
            renderItem={renderPost}
            keyExtractor={(item) => item.id}
            refreshControl={ // Use RefreshControl within FlatList
              <RefreshControl refreshing={loading} onRefresh={fetchPosts} colors={[Colors.PRIMARY]}/>
            }
            contentContainerStyle={styles.postList}
            ListEmptyComponent={
              // Empty List Text
              !loading && ( // Only show if not loading
                  <Text style={styles.emptyListText}>
                    {t('noPostsYet')}
                  </Text>
              )
            }
            keyboardShouldPersistTaps="handled" // Dismiss keyboard on tap outside inputs
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.WHITE,
  },
  newPostContainer: {
    flexDirection: "row",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
    borderRadius: 15,
    padding: 10,
    backgroundColor: Colors.LIGHT_PRIMARY,
  },
  newPostInput: {
    flex: 1,
    fontFamily: "outfit",
    padding: 10,
    minHeight: 80,
  },
  postButton: {
    backgroundColor: Colors.PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: "flex-end",
  },
  postButtonText: {
    color: Colors.WHITE,
    fontFamily: "outfit-medium",
  },
  postList: {
    paddingBottom: 20,
  },
  postContainer: {
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  userName: {
    marginLeft: 5,
    fontFamily: "outfit-medium",
    fontSize: 16,
  },
  postContent: {
    fontFamily: "outfit",
    fontSize: 16,
    marginBottom: 15,
  },
  postFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  commentButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 5,
  },
  commentButtonText: {
    marginLeft: 5,
    fontFamily: "outfit",
    color: Colors.PRIMARY,
  },
  commentSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  commentInputContainer: {
    flexDirection: "row",
    marginBottom: 10,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    padding: 8,
    fontFamily: "outfit",
  },
  sendButton: {
    backgroundColor: Colors.PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    width: 40,
    borderRadius: 10,
    marginLeft: 10,
  },
  commentItem: {
    padding: 10,
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    marginBottom: 8,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  commentUserName: {
    marginLeft: 5,
    fontFamily: "outfit-medium",
    fontSize: 14,
  },
  commentContent: {
    fontFamily: "outfit",
    fontSize: 14,
  },
  noCommentsText: {
    fontFamily: "outfit",
    fontSize: 14,
    fontStyle: "italic",
    color: "#888",
    textAlign: "center",
    padding: 10,
  },
  emptyListText: {
    fontFamily: "outfit-medium",
    fontSize: 16,
    textAlign: "center",
    marginTop: 40,
    color: "#888",
  },
});

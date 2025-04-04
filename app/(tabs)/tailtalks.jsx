import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl, 
} from "react-native";
import { useUser } from "@clerk/clerk-expo";
import { collection, query, orderBy, getDocs, Timestamp } from "firebase/firestore";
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
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showPostForm, setShowPostForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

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
      const fetchedPosts = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const formattedData = {
          ...data,
          createdAt: data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate().toISOString() 
            : data.createdAt,
          updatedAt: data.updatedAt instanceof Timestamp 
            ? data.updatedAt.toDate().toISOString() 
            : data.updatedAt
        };
        fetchedPosts.push({ id: doc.id, ...formattedData });
      });
      
      setPosts(fetchedPosts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      // Optionally: Show a translated error message to the user
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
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

  const handleEditPost = (post) => {
    setEditingPost(post);
    setShowPostForm(true);
  };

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
              name={showPostForm ? "close" : "add"} 
              size={24} 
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
      
      {showPostForm && (
        <CreatePostForm 
          editPost={editingPost}
          onSuccess={handlePostSuccess}
          onCancel={handleCancelEdit}
        />
      )}
      
      <Text style={styles.sectionTitle}>Recent Posts</Text>
    </View>
  );

  if (loading && !refreshing) {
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
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="pets" size={50} color={Colors.PRIMARY} />
            <Text style={styles.emptyText}>No posts yet. Be the first to share!</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.PRIMARY]}
          />
        }
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  headerTitle: {
    fontFamily: "outfit-medium",
    fontSize: 22,
    color: Colors.PRIMARY,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.LIGHT_PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  sectionTitle: {
    fontFamily: "outfit-medium",
    fontSize: 18,
    marginBottom: 10,
    color: "#333",
  },
  listContent: {
    padding: 15,
    paddingBottom: 30,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  emptyText: {
    fontFamily: "outfit-medium",
    fontSize: 16,
    marginTop: 15,
    color: "#888",
    textAlign: "center",
  },
});
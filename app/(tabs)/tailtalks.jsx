import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  Modal,
  Alert, // Import Alert for confirmation dialog
} from "react-native";
import React, { useEffect, useState, useCallback } from "react"; // Added useCallback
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
  deleteDoc, // Import deleteDoc
} from "firebase/firestore";
import { useTranslation } from 'react-i18next';

import PostItem from '../../components/tailtalks/PostItem';
import CreatePostForm from '../../components/tailtalks/CreatePostForm';

export default function TailTalks() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false); // Renamed for clarity
  const [isEditModalVisible, setIsEditModalVisible] = useState(false); // State for edit modal
  const [editingPost, setEditingPost] = useState(null); // State for post being edited
  const [activeCommentPostId, setActiveCommentPostId] = useState(null);

  const fetchPosts = useCallback(async () => {
    // Wrap in useCallback if it's passed as dependency elsewhere, otherwise not strictly needed here
    setLoading(true);
    try {
      const q = query(
        collection(db, "TailTalks"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const postList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(postList);
    } catch (error) {
      console.error("Error fetching posts:", error);
      // Optionally show error to user
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array if it doesn't depend on props/state outside

  useEffect(() => {
    if (isSignedIn) {
      fetchPosts();
    }
  }, [isSignedIn, fetchPosts]); // Added fetchPosts dependency

  // --- Post Handlers ---
  const handleAddPost = async (content) => {
    if (!content.trim() || !user) return;
    setLoading(true);
    try {
      await addDoc(collection(db, "TailTalks"), {
        content: content,
        userName: user.fullName || user.primaryEmailAddress?.emailAddress,
        userEmail: user.primaryEmailAddress?.emailAddress,
        createdAt: serverTimestamp(),
        comments: [],
        likes: [],
      });
      setIsCreateModalVisible(false);
      fetchPosts();
    } catch (error) {
      console.error("Error adding post:", error);
      Alert.alert(t('errorTitle'), t('errorAddPost')); // User feedback
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditModal = (post) => {
    setEditingPost(post);
    setIsEditModalVisible(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalVisible(false);
    setEditingPost(null); // Clear editing post state
  };

  const handleUpdatePost = async (postId, newContent) => {
    if (!newContent.trim()) return;
    setLoading(true);
    try {
      const postRef = doc(db, "TailTalks", postId);
      await updateDoc(postRef, {
        content: newContent,
        // Optionally update an 'updatedAt' timestamp
      });
      handleCloseEditModal();
      fetchPosts();
    } catch (error) {
      console.error("Error updating post:", error);
      Alert.alert(t('errorTitle'), t('errorUpdatePost')); // User feedback
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = (postId) => {
    Alert.alert(
      t('Confirm Deletion'), 
      t('Are you sure you want to delete this post?'), 
      [
        {
          text: t('cancel'), 
          style: "cancel"
        },
        {
          text: t('delete'), 
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              const postRef = doc(db, "TailTalks", postId);
              await deleteDoc(postRef);
              fetchPosts(); // Refresh list after deletion
            } catch (error) {
              console.error("Error deleting post:", error);
              Alert.alert(t('errorTitle'), t('errorDeletePost')); // User feedback
            } finally {
              setLoading(false);
            }
          }
        }
      ],
      { cancelable: false } // Prevent dismissing alert by tapping outside
    );
  };

  // --- Comment Handlers ---
  const handleAddComment = async (postId, commentText) => {
    if (!commentText.trim() || !user) return;
    // No setLoading here, CommentSection can handle its own loading state
    try {
      const postRef = doc(db, "TailTalks", postId);
      await updateDoc(postRef, {
        comments: arrayUnion({
          content: commentText,
          userName: user.fullName || user.primaryEmailAddress?.emailAddress,
          userEmail: user.primaryEmailAddress?.emailAddress,
          createdAt: new Date().toISOString(),
        }),
      });
      fetchPosts(); // Refetch posts to show the new comment immediately
    } catch (error) {
      console.error("Error adding comment:", error);
      Alert.alert(t('errorTitle'), t('errorAddComment'));
    }
  };

  const handleToggleComments = (postId) => {
    setActiveCommentPostId(prevId => (prevId === postId ? null : postId));
  };

  // --- Render Logic ---
  if (!isSignedIn) {
    return (
      <View style={styles.centeredView}>
        <Text style={styles.promptText}>{t('tailTalksLoginPrompt')}</Text>
        <Pressable onPress={() => router.push("/login")} style={styles.loginButton}>
          <Text style={styles.loginButtonText}>{t('logIn')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flexContainer}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <View style={styles.container}>
        {loading && !posts.length ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.PRIMARY} />
          </View>
        ) : (
          <FlatList
            data={posts}
            renderItem={({ item }) => (
              <PostItem
                post={item}
                onToggleComments={handleToggleComments}
                onAddComment={handleAddComment}
                isCommentSectionVisible={activeCommentPostId === item.id}
                currentUserId={user?.primaryEmailAddress?.emailAddress}
                onEdit={handleOpenEditModal} // Pass edit handler
                onDelete={handleDeletePost} // Pass delete handler
              />
            )}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={fetchPosts} colors={[Colors.PRIMARY]} />
            }
            contentContainerStyle={styles.postListContainer}
            ListEmptyComponent={
              !loading && (
                <Text style={styles.emptyListText}>{t('noPostsYet')}</Text>
              )
            }
            keyboardShouldPersistTaps="handled"
          />
        )}

        {/* Floating Action Button for Creating Post */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setIsCreateModalVisible(true)} // Open create modal
        >
          <MaterialIcons name="add" size={24} color={Colors.WHITE} />
        </TouchableOpacity>

        {/* Create Post Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={isCreateModalVisible}
          onRequestClose={() => setIsCreateModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <CreatePostForm
                mode="create" // Specify mode
                onSubmit={handleAddPost}
                onClose={() => setIsCreateModalVisible(false)}
                loading={loading}
              />
            </View>
          </View>
        </Modal>

        {/* Edit Post Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={isEditModalVisible}
          onRequestClose={handleCloseEditModal} // Use the specific close handler
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {editingPost && ( // Ensure editingPost is not null before rendering form
                <CreatePostForm
                  mode="edit" // Specify mode
                  initialContent={editingPost.content} // Pass initial content
                  onSubmit={(newContent) => handleUpdatePost(editingPost.id, newContent)} // Pass update handler
                  onClose={handleCloseEditModal}
                  loading={loading}
                />
              )}
            </View>
          </View>
        </Modal>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flexContainer: {
    flex: 1,
    backgroundColor: Colors.BACKGROUND_COLOR || Colors.WHITE,
  },
  container: {
    flex: 1,
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: Colors.BACKGROUND_COLOR || Colors.WHITE,
  },
  promptText: {
    fontFamily: "outfit-medium",
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
    color: Colors.DARK_GRAY,
  },
  loginButton: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    width: "80%",
    alignItems: "center",
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  loginButtonText: {
    fontFamily: "outfit-medium",
    fontSize: 18,
    color: Colors.WHITE,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  postListContainer: {
    padding: 15,
    paddingBottom: 80,
  },
  emptyListText: {
    fontFamily: "outfit-medium",
    fontSize: 16,
    textAlign: "center",
    marginTop: 50,
    color: Colors.GRAY,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 10,
    bottom: 10,
    backgroundColor: Colors.PRIMARY,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});


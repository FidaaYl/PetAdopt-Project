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

export default function TailTalks() {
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
  }, [isSignedIn]);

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
      fetchPosts();
    } catch (error) {
      console.error("Error adding post:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (postId) => {
    if (!commentText.trim() || !user) return;

    setLoading(true);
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

      setCommentText("");
      setActiveCommentPost(null);
      fetchPosts();
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderPost = ({ item }) => {
    const isCommentActive = activeCommentPost === item.id;

    return (
      <View style={styles.postContainer}>
        <View style={styles.postHeader}>
          <MaterialIcons name="person" size={24} color={Colors.PRIMARY} />
          <Text style={styles.userName}>{item.userName}</Text>
        </View>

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
            <Text style={styles.commentButtonText}>
              {item.comments?.length || 0} Comments
            </Text>
          </TouchableOpacity>
        </View>

        {isCommentActive && (
          <View style={styles.commentSection}>
            <View style={styles.commentInputContainer}>
              <TextInput
                style={styles.commentInput}
                placeholder="Add a comment..."
                value={commentText}
                onChangeText={setCommentText}
                multiline
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={() => handleAddComment(item.id)}
              >
                <MaterialIcons name="send" size={20} color={Colors.WHITE} />
              </TouchableOpacity>
            </View>

            {item.comments && item.comments.length > 0 ? (
              <FlatList
                data={item.comments}
                keyExtractor={(_, index) => index.toString()}
                renderItem={({ item: comment }) => (
                  <View style={styles.commentItem}>
                    <View style={styles.commentHeader}>
                      <MaterialIcons
                        name="person"
                        size={16}
                        color={Colors.PRIMARY}
                      />
                      <Text style={styles.commentUserName}>
                        {comment.userName}
                      </Text>
                    </View>
                    <Text style={styles.commentContent}>{comment.content}</Text>
                  </View>
                )}
              />
            ) : (
              <Text style={styles.noCommentsText}>No comments yet</Text>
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
        }}
      >
        <Text
          style={{
            fontFamily: "outfit-medium",
            fontSize: 24,
            marginBottom: 20,
            textAlign: "center",
          }}
        >
          Please log in to access TailTalks.
        </Text>
        <Pressable
          onPress={() => router.push("/login")}
          style={{
            backgroundColor: Colors.PRIMARY,
            padding: 15,
            borderRadius: 10,
            width: "100%",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "outfit-medium",
              fontSize: 18,
              color: Colors.WHITE,
            }}
          >
            Log In
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        <View style={styles.newPostContainer}>
          <TextInput
            style={styles.newPostInput}
            placeholder="Share your pet adoption experience..."
            value={newPost}
            onChangeText={setNewPost}
            multiline
          />
          <TouchableOpacity
            style={styles.postButton}
            onPress={handleAddPost}
            disabled={loading}
          >
            <Text style={styles.postButtonText}>Post</Text>
          </TouchableOpacity>
        </View>

        {loading && !posts.length ? (
          <ActivityIndicator size="large" color={Colors.PRIMARY} />
        ) : (
          <FlatList
            data={posts}
            renderItem={renderPost}
            keyExtractor={(item) => item.id}
            refreshing={loading}
            onRefresh={fetchPosts}
            contentContainerStyle={styles.postList}
            ListEmptyComponent={
              <Text style={styles.emptyListText}>
                No posts yet. Be the first to share!
              </Text>
            }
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

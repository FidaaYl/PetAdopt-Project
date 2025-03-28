import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import { useUser } from "@clerk/clerk-expo";
import { 
  doc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove,
} from "firebase/firestore";
import { db } from "../../config/FirebaseConfig";
import { useRouter } from "expo-router";

const CommentSection = ({ postId, comments = [], onRefresh }) => {
  const { user } = useUser();
  const router = useRouter();
  const [newComment, setNewComment] = useState("");

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      Alert.alert("Error", "Comment cannot be empty");
      return;
    }

    if (!user) {
      Alert.alert("Error", "Please log in to comment");
      return;
    }

    try {
      const commentData = {
        text: newComment,
        userName: user.fullName || user.primaryEmailAddress?.emailAddress,
        userEmail: user.primaryEmailAddress?.emailAddress,
        createdAt: new Date().toISOString(),
      };

      const postRef = doc(db, "TailTalks", postId);
      await updateDoc(postRef, {
        comments: arrayUnion(commentData)
      });

      setNewComment("");
      onRefresh();
    } catch (error) {
      console.error("Error adding comment:", error);
      Alert.alert("Error", "Failed to add comment");
    }
  };

  const handleDeleteComment = async (commentToDelete) => {
    if (!user) return;

    // Check if the current user is the comment owner
    if (user.primaryEmailAddress?.emailAddress !== commentToDelete.userEmail) {
      Alert.alert("Error", "You can only delete your own comments");
      return;
    }

    try {
      const postRef = doc(db, "TailTalks", postId);
      await updateDoc(postRef, {
        comments: arrayRemove(commentToDelete)
      });

      onRefresh();
    } catch (error) {
      console.error("Error deleting comment:", error);
      Alert.alert("Error", "Failed to delete comment");
    }
  };

  const renderComment = ({ item }) => {
    const isOwnComment = 
      user?.primaryEmailAddress?.emailAddress === item.userEmail;

    return (
      <View style={styles.commentContainer}>
        <View style={styles.commentHeader}>
          <TouchableOpacity 
            style={styles.userInfoContainer}
            onPress={() => {
              router.push({
                pathname: "/user-profile",
                params: {
                  userId: '',
                  userName: item.userName,
                  userEmail: item.userEmail
                }
              });
            }}
          >
            <MaterialIcons name="person" size={20} color={Colors.PRIMARY} />
            <Text style={styles.commentUserName}>{item.userName}</Text>
          </TouchableOpacity>
          {isOwnComment && (
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => handleDeleteComment(item)}
            >
              <MaterialIcons name="delete" size={20} color="red" />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.commentText}>{item.text}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.commentInputContainer}>
        <TextInput
          style={styles.commentInput}
          placeholder="Add a comment..."
          value={newComment}
          onChangeText={setNewComment}
          multiline
        />
        <TouchableOpacity 
          style={styles.sendButton}
          onPress={handleAddComment}
        >
          <MaterialIcons name="send" size={24} color={Colors.PRIMARY} />
        </TouchableOpacity>
      </View>

      {comments.length > 0 ? (
        <FlatList
          data={comments}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderComment}
          style={styles.commentsList}
        />
      ) : (
        <Text style={styles.noCommentsText}>No comments yet</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    paddingTop: 10,
  },
  commentInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  commentInput: {
    flex: 1,
    backgroundColor: Colors.LIGHT_PRIMARY,
    borderRadius: 10,
    padding: 10,
    marginRight: 10,
    minHeight: 40,
    maxHeight: 100,
  },
  sendButton: {
    padding: 10,
  },
  commentsList: {
    marginTop: 10,
  },
  commentContainer: {
    backgroundColor: Colors.LIGHT_PRIMARY,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  userInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  commentUserName: {
    marginLeft: 5,
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
  },
  commentText: {
    fontFamily: "outfit",
  },
  noCommentsText: {
    textAlign: "center",
    color: "#888",
    fontFamily: "outfit",
  },
  deleteButton: {
    padding: 5,
  },
});

export default CommentSection;
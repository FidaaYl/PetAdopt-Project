import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Colors from "../../constants/Colors";
import CommentSection from "./CommentSection";
import { doc, updateDoc, deleteDoc, increment } from "firebase/firestore";
import { db } from "../../config/FirebaseConfig";
import { useUser } from "@clerk/clerk-expo";

const PostItem = ({ post, onRefresh }) => {
  const { user } = useUser();
  const [showComments, setShowComments] = useState(false);
  const isOwner = user?.primaryEmailAddress?.emailAddress === post.userEmail;
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [hasLiked, setHasLiked] = useState(
    post.likedBy?.includes(user?.primaryEmailAddress?.emailAddress) || false
  );

  const handleToggleComments = () => {
    setShowComments(!showComments);
  };

  const handleLike = async () => {
    if (!user) return;
    
    const userEmail = user.primaryEmailAddress?.emailAddress;
    const postRef = doc(db, "TailTalks", post.id);
    
    try {
      if (hasLiked) {
        // Unlike post
        await updateDoc(postRef, {
          likesCount: increment(-1),
          likedBy: post.likedBy.filter(email => email !== userEmail)
        });
        setLikesCount(prev => prev - 1);
      } else {
        // Like post
        await updateDoc(postRef, {
          likesCount: increment(1),
          likedBy: [...(post.likedBy || []), userEmail]
        });
        setLikesCount(prev => prev + 1);
      }
      setHasLiked(!hasLiked);
    } catch (error) {
      console.error("Error updating likes:", error);
      Alert.alert("Error", "Failed to update like status");
    }
  };

  const handleDeletePost = () => {
    Alert.alert(
      "Delete Post",
      "Are you sure you want to delete this post?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "TailTalks", post.id));
              onRefresh();
              Alert.alert("Success", "Post deleted successfully");
            } catch (error) {
              console.error("Error deleting post:", error);
              Alert.alert("Error", "Failed to delete post");
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.postContainer}>
      <TouchableOpacity 
        style={styles.postHeader} 
        onPress={post.onUserPress}
      >
        <View style={styles.userInfo}>
          <MaterialIcons name="person" size={24} color={Colors.PRIMARY} />
          <Text style={styles.userName}>{post.userName}</Text>
        </View>
        
        {isOwner && (
          <View style={styles.ownerActions}>
            <TouchableOpacity 
              onPress={() => post.onEdit && post.onEdit(post)}
              style={styles.actionButton}
            >
              <MaterialIcons name="edit" size={20} color={Colors.PRIMARY} />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={handleDeletePost}
              style={styles.actionButton}
            >
              <MaterialIcons name="delete" size={20} color="red" />
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
      
      <Text style={styles.postContent}>{post.content}</Text>
      
      {post.imageUrl && (
        <Image 
          source={{ uri: post.imageUrl }} 
          style={styles.postImage} 
          resizeMode="cover"
        />
      )}
      
      <View style={styles.postFooter}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleLike}
        >
          <MaterialIcons 
            name={hasLiked ? "favorite" : "favorite-border"} 
            size={20} 
            color={hasLiked ? "red" : Colors.PRIMARY} 
          />
          <Text style={styles.actionText}>{likesCount}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleToggleComments}
        >
          <MaterialIcons name="chat-bubble-outline" size={20} color={Colors.PRIMARY} />
          <Text style={styles.actionText}>
            {post.comments?.length || 0} Comments
          </Text>
        </TouchableOpacity>
      </View>
      
      {showComments && (
        <CommentSection 
          postId={post.id} 
          comments={post.comments || []} 
          onRefresh={onRefresh} 
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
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
    justifyContent: "space-between",
    marginBottom: 10,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  ownerActions: {
    flexDirection: "row",
    gap: 10,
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
  postImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginBottom: 15,
  },
  postFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 5,
  },
  actionText: {
    marginLeft: 5,
    fontFamily: "outfit",
    color: Colors.PRIMARY,
  },
});

export default PostItem;
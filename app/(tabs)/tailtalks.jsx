import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useUser } from "@clerk/clerk-expo";
import { collection, query, orderBy, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../../config/FirebaseConfig";
import Colors from "../../constants/Colors";
import PostItem from "../../components/tailtalks/PostItem";
import CreatePostForm from "../../components/tailtalks/CreatePostForm";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function TailTalks() {
  const { user } = useUser();
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showPostForm, setShowPostForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const fetchPosts = useCallback(async () => {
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
      Alert.alert("Error", "Failed to load posts. Please try again later.");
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

  const handlePostSuccess = () => {
    setShowPostForm(false);
    setEditingPost(null);
    fetchPosts();
  };

  const handleEditPost = (post) => {
    setEditingPost(post);
    setShowPostForm(true);
  };

  const handleCancelEdit = () => {
    setEditingPost(null);
    setShowPostForm(false);
  };

  const navigateToUserPosts = () => {
    if (user) {
      router.push({
        pathname: "/(components)/tailtalks/UserPosts",
        params: {
          userId: user.id,
          userName: user.fullName || user.primaryEmailAddress?.emailAddress,
          userEmail: user.primaryEmailAddress?.emailAddress
        }
      });
    }
  };

  const navigateToUserProfile = (postUser) => {
    router.push({
      pathname: "/(components)/tailtalks/UserPosts",
      params: {
        userId: postUser.userId || '',
        userName: postUser.userName,
        userEmail: postUser.userEmail
      }
    });
  };

  const renderHeader = () => (
    <View>
      <View style={styles.headerActions}>
        <Text style={styles.headerTitle}>TailTalks Community</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => setShowPostForm(!showPostForm)}
          >
            <MaterialIcons 
              name={showPostForm ? "close" : "add"} 
              size={24} 
              color={Colors.PRIMARY} 
            />
          </TouchableOpacity>
        </View>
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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.PRIMARY} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostItem 
            post={{
              ...item,
              onEdit: user?.primaryEmailAddress?.emailAddress === item.userEmail ? handleEditPost : null,
              onUserPress: () => navigateToUserProfile({
                userId: item.userId,
                userName: item.userName,
                userEmail: item.userEmail
              })
            }}
            onRefresh={fetchPosts}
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
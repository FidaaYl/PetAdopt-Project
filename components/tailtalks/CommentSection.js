import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Colors from '../../constants/Colors'; // Adjust path if necessary
import { useTranslation } from 'react-i18next';

export default function CommentSection({ postId, comments, onAddComment, currentUserId }) {
  const { t } = useTranslation();
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false); // Local loading state for comment submission

  const handleAddCommentInternal = async () => {
    if (!commentText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // Call the handler passed from the parent (tailtalks.jsx)
      await onAddComment(postId, commentText);
      setCommentText(''); // Clear input on successful submission
    } catch (error) {
      console.error("Error submitting comment from CommentSection:", error);
      // Optionally show an error message within the component
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderCommentItem = ({ item: comment }) => (
    <View style={styles.commentItem}>
      <View style={styles.commentHeader}>
        <MaterialIcons name="person" size={16} color={Colors.PRIMARY} />
        <Text style={styles.commentUserName}>{comment.userName}</Text>
        {/* Optionally add timestamp: <Text style={styles.commentTimestamp}>{formatTimestamp(comment.createdAt)}</Text> */}
      </View>
      <Text style={styles.commentContent}>{comment.content}</Text>
    </View>
  );

  // Sort comments by date, newest first
  const sortedComments = [...comments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <View style={styles.commentSectionContainer}>
      {/* Comment Input Area */}
      <View style={styles.commentInputContainer}>
        <TextInput
          style={styles.commentInput}
          placeholder={t('addCommentPlaceholder')}
          value={commentText}
          onChangeText={setCommentText}
          multiline
          placeholderTextColor={Colors.GRAY}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!commentText.trim() || isSubmitting) && styles.disabledButton]}
          onPress={handleAddCommentInternal}
          disabled={!commentText.trim() || isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={Colors.WHITE} />
          ) : (
            <MaterialIcons name="send" size={20} color={Colors.WHITE} />
          )}
        </TouchableOpacity>
      </View>

      {/* Comments List */}
      {sortedComments.length > 0 ? (
        <FlatList
          data={sortedComments}
          renderItem={renderCommentItem}
          keyExtractor={(item, index) => item.id || index.toString()} // Use a unique ID if available
          style={styles.commentsList}
          scrollEnabled={false} // Disable scrolling if nested in PostItem's scrollview
        />
      ) : (
        <Text style={styles.noCommentsText}>{t('noCommentsYet')}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  commentSectionContainer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.LIGHT_GRAY || '#eee',
  },
  commentInputContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    alignItems: 'center', // Align items vertically
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY || '#e0e0e0',
    borderRadius: 20, // More rounded input
    paddingVertical: 8,
    paddingHorizontal: 15,
    fontFamily: 'outfit',
    fontSize: 14,
    backgroundColor: Colors.WHITE,
    marginRight: 10,
    maxHeight: 80, // Limit height
  },
  sendButton: {
    backgroundColor: Colors.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
    height: 40,
    borderRadius: 20, // Circular button
  },
  disabledButton: {
    backgroundColor: Colors.LIGHT_GRAY || '#d3d3d3',
  },
  commentsList: {
    marginTop: 10,
    // Max height can be set if needed, e.g., maxHeight: 200
  },
  commentItem: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: Colors.LIGHT_PRIMARY || '#f9f9f9',
    borderRadius: 8,
    marginBottom: 8,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentUserName: {
    marginLeft: 6,
    fontFamily: 'outfit-medium',
    fontSize: 13,
    color: Colors.DARK_GRAY,
  },
  commentTimestamp: {
    marginLeft: 'auto', // Push timestamp to the right
    fontFamily: 'outfit',
    fontSize: 11,
    color: Colors.GRAY,
  },
  commentContent: {
    fontFamily: 'outfit',
    fontSize: 14,
    lineHeight: 18,
    color: Colors.BLACK,
  },
  noCommentsText: {
    fontFamily: 'outfit',
    fontSize: 14,
    fontStyle: 'italic',
    color: Colors.GRAY,
    textAlign: 'center',
    padding: 15,
  },
});


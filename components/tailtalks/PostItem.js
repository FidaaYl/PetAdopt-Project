import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Colors from '../../constants/Colors'; // Adjust path if necessary
import CommentSection from './CommentSection';
import { useTranslation } from 'react-i18next';

export default function PostItem({
  post,
  onToggleComments,
  onAddComment,
  isCommentSectionVisible,
  currentUserId,
  onDelete, // Added onDelete prop
  onEdit,   // Added onEdit prop
}) {
  const { t } = useTranslation();
  const commentCount = post.comments?.length || 0;
  const isOwner = post.userEmail === currentUserId; // Check if the current user owns the post

  return (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <MaterialIcons name="person" size={24} color={Colors.PRIMARY} />
        <Text style={styles.userName}>{post.userName}</Text>
        {/* Optional: Add timestamp */} 
        {/* <Text style={styles.timestamp}>{formatTimestamp(post.createdAt)}</Text> */}
        
        {/* Action Buttons for Owner */} 
        {isOwner && (
          <View style={styles.actionButtons}>
             <TouchableOpacity onPress={() => onEdit(post)} style={styles.iconButton}> {/* Pass the whole post object */} 
               <MaterialIcons name="edit" size={18} color={Colors.GRAY} />
             </TouchableOpacity>
             <TouchableOpacity onPress={() => onDelete(post.id)} style={styles.iconButton}>
               <MaterialIcons name="delete" size={18} color={Colors.DANGER || 'red'} />
             </TouchableOpacity>
          </View>
        )}
      </View>

      <Text style={styles.postContent}>{post.content}</Text>

      <View style={styles.postFooter}>
        {/* Like button placeholder */}
        {/* <TouchableOpacity style={styles.footerButton}>
          <MaterialIcons name="thumb-up-off-alt" size={20} color={Colors.GRAY} />
          <Text style={styles.footerButtonText}>{post.likes?.length || 0}</Text>
        </TouchableOpacity> */}

        <TouchableOpacity
          style={styles.footerButton}
          onPress={() => onToggleComments(post.id)}
        >
          <MaterialIcons
            name={isCommentSectionVisible ? "chat-bubble" : "chat-bubble-outline"}
            size={20}
            color={Colors.PRIMARY}
          />
          <Text style={styles.commentButtonText}>
            {t('commentsCount', { count: commentCount })}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Conditionally render Comment Section */}
      {isCommentSectionVisible && (
        <CommentSection
          postId={post.id}
          comments={post.comments || []} // Ensure comments is an array
          onAddComment={onAddComment} // Pass the handler down
          currentUserId={currentUserId}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  postContainer: {
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY || '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  userName: {
    marginLeft: 8,
    fontFamily: 'outfit-medium',
    fontSize: 15,
    color: Colors.DARK_GRAY,
    flex: 1, // Allow username to take space before action buttons
  },
  timestamp: {
    fontFamily: 'outfit',
    fontSize: 12,
    color: Colors.GRAY,
    marginRight: 10, // Add margin if timestamp and actions are together
  },
  actionButtons: {
    flexDirection: 'row',
    marginLeft: 'auto', // Push buttons to the right
  },
  iconButton: {
    marginLeft: 10,
    padding: 5, // Add padding for easier touch
  },
  postContent: {
    fontFamily: 'outfit',
    fontSize: 16,
    lineHeight: 22,
    color: Colors.BLACK,
    marginBottom: 15,
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: Colors.LIGHT_GRAY || '#eee',
    paddingTop: 10,
    marginTop: 5,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginLeft: 15,
  },
  footerButtonText: {
    marginLeft: 5,
    fontFamily: 'outfit',
    fontSize: 14,
    color: Colors.GRAY,
  },
  commentButtonText: {
    marginLeft: 5,
    fontFamily: 'outfit-medium',
    fontSize: 14,
    color: Colors.PRIMARY,
  },
});


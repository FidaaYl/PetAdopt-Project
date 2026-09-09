import React, { useState, useEffect } from 'react'; // Import useEffect
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Colors from '../../constants/Colors'; // Adjust path if necessary
import { useTranslation } from 'react-i18next';

export default function CreatePostForm({
  mode = 'create', // Default to 'create' mode
  initialContent = '', // Default initial content
  onSubmit,
  onClose,
  loading,
}) {
  const { t } = useTranslation();
  const [postContent, setPostContent] = useState(initialContent);

  // Update state if initialContent changes (e.g., when opening edit modal for a different post)
  useEffect(() => {
    setPostContent(initialContent);
  }, [initialContent]);

  const handleSubmit = () => {
    if (postContent.trim() && !loading) {
      onSubmit(postContent);
      // Don't clear input automatically in edit mode, parent component handles closing/resetting
      if (mode === 'create') {
          setPostContent(''); 
      }
    }
  };

  const title = mode === 'edit' ? t('edit') : t('create');
  const submitButtonText = mode === 'edit' ? t('update') : t('post');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <TextInput
        style={styles.input}
        placeholder={t('newPostPlaceholder')}
        value={postContent}
        onChangeText={setPostContent}
        multiline
        placeholderTextColor={Colors.GRAY}
        textAlignVertical="top"
        autoFocus={true} // Focus input when modal opens
      />
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.closeButton]}
          onPress={onClose}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{t('cancel')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button,
            styles.submitButton,
            (!postContent.trim() || loading) && styles.disabledButton,
          ]}
          onPress={handleSubmit}
          disabled={!postContent.trim() || loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color={Colors.WHITE} />
          ) : (
            <Text style={styles.buttonText}>{submitButtonText}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontFamily: 'outfit-medium',
    marginBottom: 15,
    color: Colors.DARK_GRAY,
  },
  input: {
    width: '100%',
    minHeight: 100,
    maxHeight: 200,
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY || '#ccc',
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
    fontFamily: 'outfit',
    fontSize: 16,
    backgroundColor: Colors.LIGHT_PRIMARY || '#f9f9f9',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    backgroundColor: Colors.GRAY,
  },
  submitButton: {
    backgroundColor: Colors.PRIMARY,
  },
  buttonText: {
    color: Colors.WHITE,
    fontFamily: 'outfit-medium',
    fontSize: 16,
  },
  disabledButton: {
    backgroundColor: Colors.LIGHT_GRAY || '#d3d3d3',
  },
});


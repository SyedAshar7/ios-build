import { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    ActivityIndicator,
    Alert,
    Image
} from 'react-native';
import MaterialIcon from '@react-native-vector-icons/material-icons';
import Ionicons from '@react-native-vector-icons/ionicons';

const CommentModal = ({
    visible,
    onClose,
    postId,
    comments = [],
    onAddComment,
    onLikeComment,
    isLoading = false
}) => {
    const [localComments, setLocalComments] = useState(comments);
    const [newComment, setNewComment] = useState('');
    const [replyingTo, setReplyingTo] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const commentInputRef = useRef(null);

    useEffect(() => {
        setLocalComments(comments);
    }, [comments, visible]);

    const handleSubmitComment = async () => {
        if (!newComment.trim() || isSubmitting) return;

        setIsSubmitting(true);
        try {
            const commentData = {
                content: newComment.trim(),
                parentCommentId: replyingTo?._id || null
            };

            const success = await onAddComment(postId, commentData);

            if (success) {
                setNewComment('');
                setReplyingTo(null);
                Keyboard.dismiss();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to post comment. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReply = (comment) => {
        setReplyingTo(comment);
        setTimeout(() => commentInputRef.current?.focus(), 100);
    };

    const cancelReply = () => {
        setReplyingTo(null);
        setNewComment('');
    };

    const formatCount = (count) => {
        if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
        if (count >= 1000) return (count / 1000).toFixed(1) + 'K';
        if (count === 0) return '';
        return count.toString();
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);

        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        if (diffInHours < 24) return `${diffInHours}h ago`;
        if (diffInDays < 7) return `${diffInDays}d ago`;

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const renderComment = ({ item: comment }) => (
        <View style={styles.commentContainer}>
            <Image
                source={comment.user?.avatar ?
                    { uri: comment.user.avatar } :
                    require('../../assets/default_avatar.jpg')
                }
                style={styles.avatar}
            />
            <View style={styles.commentContent}>
                <View style={styles.commentHeader}>
                    <Text style={styles.userName}>
                        {comment.user?.fullName || 'Anonymous User'}
                    </Text>
                    <Text style={styles.timestamp}>
                        {formatDate(comment.createdAt)}
                    </Text>
                </View>
                <Text style={styles.commentText}>{comment.content}</Text>
                <View style={styles.commentActions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        //onPress={() => onLikeComment(comment._id, false, null, comment.isLiked ? "unlike" : "like")}
                        onPress={() => onLikeComment(comment._id, comment.isLiked ? "unlike" : "like")}
                    >
                        <Ionicons
                            name={comment.isLiked ? "heart" : "heart-outline"}
                            size={16}
                            color={comment.isLiked ? "#e74c3c" : "#666"}
                        />
                        <Text style={[
                            styles.actionText,
                            comment.isLiked && styles.likedActionText
                        ]}>
                            {formatCount(comment.likes.length)}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleReply(comment)}
                    >
                        <MaterialIcon name="reply" size={16} color="#666" />
                        <Text style={styles.actionText}>Reply</Text>
                    </TouchableOpacity>
                </View>

                {comment.replies && comment.replies.length > 0 && (
                    <View style={styles.repliesContainer}>
                        {comment.replies.map((reply) => (
                            <View key={reply._id} style={styles.replyContainer}>
                                <Image
                                    source={reply.user?.avatar ?
                                        { uri: reply.user.avatar } :
                                        require('../../assets/default_avatar.jpg')
                                    }
                                    style={styles.replyAvatar}
                                />
                                <View style={styles.replyContent}>
                                    <View style={styles.replyHeader}>
                                        <Text style={styles.replyUserName}>
                                            {reply.user?.fullName || 'Anonymous User'}
                                        </Text>
                                        <Text style={styles.replyTimestamp}>
                                            {formatDate(reply.createdAt)}
                                        </Text>
                                    </View>
                                    <Text style={styles.replyText}>{reply.content}</Text>
                                    {/* <View style={styles.commentActions}>
                                        <TouchableOpacity
                                            style={styles.actionButton}
                                            onPress={() => onLikeComment(reply._id, true, comment._id)}
                                        >
                                            <Icon
                                                name={reply.isLiked ? "heart" : "heart-outline"}
                                                size={14}
                                                color={reply.isLiked ? "#e74c3c" : "#666"}
                                            />
                                            <Text style={[
                                                styles.actionText,
                                                reply.isLiked && styles.likedActionText
                                            ]}>
                                                {formatCount(reply.likes || 0)}
                                            </Text>
                                        </TouchableOpacity>
                                    </View> */}
                                </View>
                            </View>
                        ))}
                    </View>
                )}
            </View>
        </View>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={false}
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Comments</Text>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color="#000" />
                    </TouchableOpacity>
                </View>

                {isLoading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#007AFF" />
                    </View>
                ) : (
                    <FlatList
                        data={localComments}
                        renderItem={renderComment}
                        keyExtractor={item => item._id}
                        contentContainerStyle={styles.commentsList}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Ionicons name="chatbubble-outline" size={64} color="#ccc" />
                                <Text style={styles.emptyText}>No comments yet</Text>
                                <Text style={styles.emptySubtext}>Be the first to comment!</Text>
                            </View>
                        }
                    />
                )}

                {replyingTo && (
                    <View style={styles.replyIndicator}>
                        <Text style={styles.replyIndicatorText} numberOfLines={1}>
                            Replying to {replyingTo.user?.fullName || 'Anonymous User'}
                        </Text>
                        <TouchableOpacity onPress={cancelReply}>
                            <Ionicons name="close" size={20} color="#666" />
                        </TouchableOpacity>
                    </View>
                )}

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.inputContainer}
                >
                    <View style={styles.inputWrapper}>
                        <TextInput
                            ref={commentInputRef}
                            style={styles.input}
                            placeholder={replyingTo ? "Write a reply..." : "Write a comment..."}
                            placeholderTextColor="#999"
                            value={newComment}
                            onChangeText={setNewComment}
                            multiline
                            maxLength={500}
                            editable={!isSubmitting}
                        />
                        <TouchableOpacity
                            style={[
                                styles.sendButton,
                                (!newComment.trim() || isSubmitting) && styles.sendButtonDisabled
                            ]}
                            onPress={handleSubmitComment}
                            disabled={!newComment.trim() || isSubmitting}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Ionicons name="send" size={20} color="#fff" />
                            )}
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000',
    },
    closeButton: {
        padding: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    commentsList: {
        flexGrow: 1,
        padding: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
    },
    commentContainer: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    commentContent: {
        flex: 1,
    },
    commentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    userName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#2c3e50',
    },
    timestamp: {
        fontSize: 12,
        color: '#7f8c8d',
    },
    commentText: {
        fontSize: 15,
        color: '#34495e',
        lineHeight: 20,
        marginBottom: 8,
    },
    commentActions: {
        flexDirection: 'row',
        gap: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionText: {
        fontSize: 13,
        color: '#666',
    },
    likedActionText: {
        color: '#e74c3c',
    },
    repliesContainer: {
        marginTop: 12,
        paddingLeft: 12,
        borderLeftWidth: 2,
        borderLeftColor: '#ecf0f1',
    },
    replyContainer: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    replyAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 10,
    },
    replyContent: {
        flex: 1,
    },
    replyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    replyUserName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2c3e50',
    },
    replyTimestamp: {
        fontSize: 11,
        color: '#7f8c8d',
    },
    replyText: {
        fontSize: 14,
        color: '#34495e',
        lineHeight: 18,
        marginBottom: 4,
    },
    replyIndicator: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#f8f9fa',
        borderTopWidth: 1,
        borderTopColor: '#e9ecef',
    },
    replyIndicatorText: {
        fontSize: 14,
        color: '#666',
        fontStyle: 'italic',
        flex: 1,
        marginRight: 8,
    },
    inputContainer: {
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
        padding: 16,
        backgroundColor: '#fff',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 12,
    },
    input: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
        maxHeight: 100,
        fontSize: 15,
        color: '#2c3e50',
    },
    sendButton: {
        backgroundColor: '#007AFF',
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: '#ccc',
    },
});

export default CommentModal;
import { useState, useRef } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    useWindowDimensions
} from 'react-native';
import { COLORS } from '../../utils/appConfig';
import { useAuthStore } from '../../store/useAuthStore';
import { addComment, likeComment, addReply } from '../../api/posts.api';
import MaterialIcon from '@react-native-vector-icons/material-icons';
import Feather from '@react-native-vector-icons/feather';
import Ionicons from '@react-native-vector-icons/ionicons';
import uuid from 'react-native-uuid';
import Video from 'react-native-video';
import CommentModal from './CommentModal';

const PostCard = ({
    post,
    onLike,
    onCommentUpdate,
    onShare,
    onPressUser
}) => {
    const [liked, setLiked] = useState(post.myLike || false);
    const [follow, setFollow] = useState(post.myFollow || false);
    const [likeCount, setLikeCount] = useState(post.likesCount || 0);
    const [shareCount, setShareCount] = useState(post.shares || 0);
    const [imageLoading, setImageLoading] = useState(!!post.imageVideoUrl);
    const [imageError, setImageError] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isVideoPaused, setIsVideoPaused] = useState(false);
    const [isBuffering, setIsBuffering] = useState(false);
    const [commentModalVisible, setCommentModalVisible] = useState(false);
    const [comments, setComments] = useState(post.comments || []);

    const videoRef = useRef(null);

    const { width } = useWindowDimensions();

    const { authUser } = useAuthStore();

    const handleAddComment = async (postId, commentData) => {
        try {
            let newComment = null;
            let updatedComments;
            let newReply = null;

            // Add the new comment to local state
            if (commentData.parentCommentId) {
                // This is a reply
                newReply = { _id: uuid.v4().replace(/-/g, '').slice(0, 24), userId: authUser._id, user: authUser, content: commentData.content, createdAt: new Date() };

                updatedComments = comments.map(comment =>
                    comment._id === commentData.parentCommentId
                        ? {
                            ...comment,
                            replies: [...(comment.replies || []), newReply]
                        }
                        : comment
                );
            } else {
                // This is a top-level comment
                newComment = { content: commentData.content, user: authUser, userId: authUser._id, likes: [], replies: [], isLiked: false, createdAt: new Date(), _id: uuid.v4().replace(/-/g, '').slice(0, 24) };

                updatedComments = [...comments, newComment];
            }

            setComments(updatedComments);

            if (onCommentUpdate) onCommentUpdate(postId, updatedComments);

            let response;

            if (commentData.parentCommentId) {
                response = await addReply(commentData.parentCommentId, newReply, postId);
            } else {
                response = await addComment(postId, newComment);
            }

            if (response.success) return true;

            return false;
        } catch (error) {
            console.log('Error adding comment:', error);
            return false;
        }
    };

    // const handleLikeComment = async (commentId, isReply = false, parentCommentId = null, action) => {
    const handleLikeComment = async (commentId, action) => {
        let updatedComments;

        // if (isReply && parentCommentId) {
        //     updatedComments = comments.map(comment =>
        //         comment._id === parentCommentId
        //             ? {
        //                 ...comment,
        //                 replies: comment.replies.map(reply =>
        //                     reply._id === commentId
        //                         ? {
        //                             ...reply,
        //                             likes: reply.isLiked ? reply.likes - 1 : reply.likes + 1,
        //                             isLiked: !reply.isLiked
        //                         }
        //                         : reply
        //                 )
        //             }
        //             : comment
        //     );
        // } else {
        //     if (action === "like") {
        //         updatedComments = comments.map(comment => comment._id === commentId ? {
        //             ...comment,
        //             likes: [...comment.likes, authUser._id],
        //             isLiked: true,
        //         } : comment);
        //     } else {
        //         updatedComments = comments.map(comment => comment._id === commentId ? {
        //             ...comment,
        //             likes: comment.likes.filter(like => like !== authUser._id),
        //             isLiked: false,
        //         } : comment);
        //     }
        // }

        if (action === "like") {
            updatedComments = comments.map(comment => comment._id === commentId ? {
                ...comment,
                likes: [...comment.likes, authUser._id],
                isLiked: true,
            } : comment);
        } else {
            updatedComments = comments.map(comment => comment._id === commentId ? {
                ...comment,
                likes: comment.likes.filter(like => like !== authUser._id),
                isLiked: false,
            } : comment);
        }

        setComments(updatedComments);

        // Update parent component
        if (onCommentUpdate) onCommentUpdate(post._id, updatedComments);

        try {
            // const response = await likeComment(commentId, isReply, parentCommentId, action);
            const response = await likeComment(commentId, action);
            if (!response.success) throw new Error(response.message);
        } catch (error) {
            console.log('Error liking comment:', error);
        }
    };

    const handleLike = () => {
        const newLiked = !liked;
        setLiked(newLiked);
        setLikeCount(newLiked ? likeCount + 1 : Math.max(0, likeCount - 1));

        if (onLike) {
            onLike(post._id, newLiked);
        }
    };

    const handleComment = () => {
        setCommentModalVisible(true);
    };

    const handleShare = () => {
        const newShareCount = shareCount + 1;
        setShareCount(newShareCount);

        if (onShare) {
            onShare(post._id);
        }
    };

    const handlePressUser = () => {
        if (onPressUser) {
            onPressUser(post.user);
        }
    };

    const handleImageError = () => {
        setImageLoading(false);
        setImageError(true);
    };

    const toggleExpand = () => {
        setIsExpanded(!isExpanded);
    };

    const toggleVideoPlayback = () => {
        setIsVideoPaused(!isVideoPaused);
    };

    const handleVideoLoadStart = () => {
        setIsBuffering(true);
        setImageLoading(true);
    };

    const handleVideoLoad = () => {
        setIsBuffering(false);
        setImageLoading(false);
    };

    const handleVideoError = (error) => {
        console.log('Video error:', error);
        setIsBuffering(false);
        setImageError(true);
    };

    const handleBuffer = ({ isBuffering: buffering }) => {
        setIsBuffering(buffering);
    };

    const handleFollow = () => {
        setFollow(prev => !prev);
    }

    const formatCount = (count) => {
        if (count >= 1000000) {
            return (count / 1000000).toFixed(1) + 'M';
        } else if (count >= 1000) {
            return (count / 1000).toFixed(1) + 'K';
        }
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

    const renderMedia = () => {
        if (!post.imageVideoUrl || imageError) return null;

        // Calculate height based on aspect ratio and screen width
        const mediaAspectRatio = post.contentType === 'IMAGE' ? 4 / 3 : 16 / 9;
        const mediaHeight = Math.min(width * mediaAspectRatio, 400);

        if (post.contentType === 'IMAGE') {
            return (
                <View style={styles.mediaContainer}>
                    {imageLoading && (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#007AFF" />
                        </View>
                    )}
                    <Image
                        source={{ uri: post.imageVideoUrl }}
                        style={[styles.media, { width: width, height: mediaHeight }]}
                        resizeMode="cover"
                        onLoadStart={() => setImageLoading(true)}
                        onLoadEnd={() => setImageLoading(false)}
                        onError={handleImageError}
                    />
                    <TouchableOpacity style={styles.mediaBadge}>
                        <Ionicons name="image" size={16} color="#fff" />
                        <Text style={styles.mediaBadgeText}>Photo</Text>
                    </TouchableOpacity>
                </View>
            );
        } else if (post.contentType === 'VIDEO') {
            return (
                <View style={styles.mediaContainer}>
                    <View style={[styles.videoContainer, { height: mediaHeight }]}>
                        {imageLoading && (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color="#007AFF" />
                            </View>
                        )}

                        <Video
                            ref={videoRef}
                            source={{ uri: post.imageVideoUrl }}
                            style={[styles.videoPlayer, { height: mediaHeight }]}
                            resizeMode="cover"
                            paused={isVideoPaused}
                            onLoadStart={handleVideoLoadStart}
                            onLoad={handleVideoLoad}
                            onError={handleVideoError}
                            onBuffer={handleBuffer}
                            repeat={true}
                            muted={false}
                        />

                        {!isVideoPaused && isBuffering && (
                            <View style={styles.bufferingOverlay}>
                                <ActivityIndicator size="large" color="#fff" />
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.videoOverlay}
                            onPress={toggleVideoPlayback}
                            activeOpacity={0.9}
                        >
                            {/* {isVideoPaused && (
                                <LinearGradient
                                    colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
                                    style={styles.playButtonGradient}
                                >
                                    <Icon name="play-circle" size={60} color="#fff" style={styles.playIcon} />
                                    <Text style={styles.playText}>Tap to Play</Text>
                                </LinearGradient>
                            )}

                            {!isVideoPaused && (
                                <View style={styles.playingOverlay}>
                                    <Icon name="pause-circle" size={60} color="#fff" style={styles.playIcon} />
                                </View>
                            )} */}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.mediaBadge}>
                            <Ionicons name="videocam" size={16} color="#fff" />
                            <Text style={styles.mediaBadgeText}>Video</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }
        return null;
    };

    const shouldShowReadMore = post.content && post.content.length > 150 && !isExpanded;
    const displayContent = isExpanded ? post.content : (post.content ? post.content.slice(0, 150) + (post.content.length > 150 ? '...' : '') : '');

    return (
        <>
            <View style={styles.container}>
                {/* Header with user info */}
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={handlePressUser}
                        style={styles.userInfo}
                        activeOpacity={0.7}
                    >
                        <View style={styles.avatarContainer}>
                            <Image
                                source={post.user?.avatar ?
                                    { uri: post.user.avatar } :
                                    require('../../assets/default_avatar.jpg')
                                }
                                style={styles.avatar}
                            />
                        </View>
                        <View style={styles.userDetails}>
                            <Text style={styles.userName} numberOfLines={1}>
                                {post.user?.fullName || 'Unknown User'}
                            </Text>
                            <Text style={styles.timestamp}>
                                {formatDate(post.createdAt)}
                            </Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.moreButton} activeOpacity={0.7} onPress={handleFollow}>
                        {/* <FeatherIcon name="more-horizontal" size={22} color="#666" /> */}
                        {
                            !follow ? (
                                <Text style={{ color: COLORS.primary, fontSize: 17, fontWeight: 'semibold' }}><Feather name="plus" size={18} color={COLORS.primary} /> Follow</Text>
                            ) : (
                                <Text style={{ color: COLORS.lightText, fontSize: 17, fontWeight: 'semibold' }}><Feather name="check" size={18} color={COLORS.lightText} /> Following</Text>
                            )
                        }
                    </TouchableOpacity>
                </View>

                {/* Post content */}
                {post.content ? (
                    <View style={styles.contentContainer}>
                        <Text style={styles.content} numberOfLines={isExpanded ? undefined : 3}>
                            {displayContent}
                        </Text>
                        {shouldShowReadMore && (
                            <TouchableOpacity onPress={toggleExpand}>
                                <Text style={styles.readMore}>Read more</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                ) : null}

                {/* Media content - Full width without padding */}
                {renderMedia()}

                {/* Stats */}
                {/* <View style={styles.statsContainer}>
                <View style={styles.statsRow}>
                    {likeCount > 0 && (
                        <View style={styles.statItem}>
                            <Icon name="heart" size={16} color="#e74c3c" />
                            <Text style={styles.statText}>{formatCount(likeCount)}</Text>
                        </View>
                    )}
                    {commentCount > 0 && (
                        <View style={styles.statItem}>
                            <MaterialIcon name="mode-comment" size={16} color="#3498db" />
                            <Text style={styles.statText}>{formatCount(commentCount)}</Text>
                        </View>
                    )}
                    {shareCount > 0 && (
                        <View style={styles.statItem}>
                            <FeatherIcon name="share" size={16} color="#27ae60" />
                            <Text style={styles.statText}>{formatCount(shareCount)}</Text>
                        </View>
                    )}
                </View>
            </View> */}

                {/* Action buttons */}
                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleLike}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name={liked ? "heart" : "heart-outline"}
                            size={22}
                            color={liked ? "#e74c3c" : "#666"}
                        />
                        <Text style={[styles.actionText, liked && styles.likedText]}>
                            {likeCount === 0 ? 'Like' : formatCount(likeCount)}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleComment}
                        activeOpacity={0.7}
                    >
                        <MaterialIcon name="comment" size={20} color="#666" />
                        <Text style={styles.actionText}>{post.commentsCount === 0 ? 'Comment' : formatCount(post.commentsCount)}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleShare}
                        activeOpacity={0.7}
                    >
                        <Feather name="share" size={20} color="#666" />
                        <Text style={styles.actionText}>Share</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <CommentModal
                visible={commentModalVisible}
                onClose={() => setCommentModalVisible(false)}
                postId={post._id}
                comments={post.comments || []}
                onAddComment={handleAddComment}
                onLikeComment={handleLikeComment}
            />
        </>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        marginVertical: 12,
        overflow: 'hidden'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingBottom: 16,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatarContainer: {
        marginRight: 12,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#f8f9fa',
        borderWidth: 2,
        borderColor: '#fff',
    },
    userDetails: {
        flex: 1,
        justifyContent: 'center',
    },
    userName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#2c3e50',
        marginBottom: 2,
        letterSpacing: -0.3,
    },
    timestamp: {
        fontSize: 13,
        color: '#7f8c8d',
        fontWeight: '500',
    },
    moreButton: {
        padding: 8,
    },
    contentContainer: {
        paddingHorizontal: 20,
        paddingBottom: 16,
    },
    content: {
        fontSize: 15,
        lineHeight: 22,
        color: '#34495e',
        fontWeight: '400',
    },
    readMore: {
        color: '#3498db',
        fontWeight: '600',
        fontSize: 14,
        marginTop: 4,
    },
    // Media styles for full width
    mediaContainer: {
        width: '100%',
        backgroundColor: '#ecf0f1',
        position: 'relative',
    },
    media: {
        width: '100%',
    },
    videoPlayer: {
        width: '100%',
        backgroundColor: '#000',
    },
    videoContainer: {
        position: 'relative',
        width: '100%',
        backgroundColor: '#000',
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
        backgroundColor: 'rgba(255,255,255,0.9)',
    },
    videoOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    bufferingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    playButtonGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    playIcon: {
        marginBottom: 8,
    },
    playText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 4,
    },
    mediaBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    mediaBadgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    statsContainer: {
        paddingHorizontal: 20,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#ecf0f1',
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statText: {
        fontSize: 14,
        color: '#7f8c8d',
        fontWeight: '500',
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: 20,
        paddingTop: 12,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#f8f9fa',
        minWidth: 80,
        gap: 6,
    },
    actionText: {
        fontSize: 14,
        color: '#2c3e50',
        fontWeight: '600',
    },
    likedText: {
        color: '#e74c3c',
    },
});

export default PostCard;
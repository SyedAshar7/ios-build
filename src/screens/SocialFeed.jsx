import { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    FlatList,
    Text,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { uploadImageToCloudinary, uploadVideoToCloudinary } from '../utils/cloudinary';
import { createPost, getPosts, likePost } from '../api/posts.api';
import { showMessage } from 'react-native-flash-message';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../utils/appConfig';
import Ionicons from '@react-native-vector-icons/ionicons';
import PostCard from '../components/Posts/PostCard';
import PostUpload from './PostUpload';

const SocialFeed = () => {
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [feedPosts, setFeedPosts] = useState([]);
    const [uploadModalVisible, setUploadModalVisible] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalPosts: 0,
        hasNext: false,
        hasPrev: false
    });

    const navigation = useNavigation();

    const fetchPosts = async (page = 1, isRefreshing = false) => {
        try {
            if (isRefreshing) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await getPosts(page);

            if (response.success) {
                const { posts, pagination: paginationData } = response.data;

                if (isRefreshing || page === 1) {
                    setFeedPosts(posts);
                } else {
                    setFeedPosts(prev => [...prev, ...posts]);
                }

                setPagination(paginationData);
            } else {
                showMessage({ message: 'Failed to fetch posts', type: 'danger' });
            }
        } catch (error) {
            console.log('Error fetching posts:', error);
            showMessage({ message: 'Failed to fetch posts', type: 'danger' });
        } finally {
            setRefreshing(false);
            setLoading(false);
        }
    };

    // Initial load
    useEffect(() => {
        fetchPosts(1);
    }, []);

    // Refresh function
    const onRefresh = () => {
        fetchPosts(1, true);
    };

    // Load more function
    const loadMorePosts = () => {
        if (loading || !pagination.hasNext) return;
        fetchPosts(pagination.currentPage + 1);
    };

    const handleSubmitPost = async (postData) => {
        setIsUploading(true);

        try {
            let mediaUrl = null;

            if (postData.media && postData.contentType === 'IMAGE') {
                mediaUrl = await uploadImageToCloudinary(postData.media);
            } else if (postData.media && postData.contentType === 'VIDEO') {
                mediaUrl = await uploadVideoToCloudinary(postData.media);
            }

            const postPayload = {
                content: postData.content,
                contentType: postData.contentType,
                imageVideoUrl: mediaUrl
            };

            const response = await createPost(postPayload);

            if (response.success) {
                showMessage({
                    message: response.message,
                    type: 'success',
                    duration: 3000
                });

                setUploadModalVisible(false);

                // Refresh the feed to show the new post
                fetchPosts(1, true);
            } else {
                throw new Error(response.message || 'Failed to create post');
            }
        } catch (error) {
            console.log('Upload error:', error);
            showMessage({
                message: error.message || 'Failed to create post. Please try again.',
                type: 'danger',
                duration: 4000
            });
        } finally {
            setIsUploading(false);
        }
    };

    const handleLike = async (postId, liked) => {
        setFeedPosts(prevPosts =>
            prevPosts.map(post =>
                post._id === postId
                    ? {
                        ...post,
                        likes: liked ? post.likes + 1 : Math.max(0, post.likes - 1)
                    }
                    : post
            )
        );
        await likePost(postId, liked ? 'like' : 'unlike');
    };

    const handleCommentUpdate = (postId, updatedComments) => {
        setFeedPosts(prevPosts =>
            prevPosts.map(post =>
                post._id === postId
                    ? {
                        ...post,
                        comments: updatedComments,
                        commentsCount: updatedComments.length
                    }
                    : post
            )
        );
    };

    const handleShare = (postId) => {
        console.log(`Share post ${postId}`);
        // Implement share functionality
    };

    const handlePressUser = (user) => {
        console.log('Pressed user:', user);
        // Navigate to user profile
        navigation.navigate('Profile', { userId: user._id });
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.replace("ChatList")}>
                <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
                Social Feed
            </Text>
            <TouchableOpacity
                style={styles.createButton}
                onPress={() => setUploadModalVisible(true)}
            >
                <Ionicons name="create-outline" size={24} color={COLORS.primary} />
            </TouchableOpacity>
        </View>
    );

    const renderFooter = () => {
        if (!loading) return null;

        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
        );
    };

    return (
        <>
            <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
                {renderHeader()}
                <FlatList
                    data={feedPosts}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                        <PostCard
                            post={item}
                            onLike={handleLike}
                            onCommentUpdate={handleCommentUpdate}
                            onShare={handleShare}
                            onPressUser={handlePressUser}
                        />
                    )}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={COLORS.primary}
                            colors={[COLORS.primary]}
                        />
                    }
                    ListFooterComponent={renderFooter}
                    // ListEmptyComponent={renderEmpty}
                    onEndReached={loadMorePosts}
                    onEndReachedThreshold={0.3}
                    contentContainerStyle={feedPosts.length === 0 && styles.flatListContent}
                />
                {/* {renderListFooter()} */}

                <Modal
                    visible={uploadModalVisible}
                    animationType="slide"
                    onRequestClose={() => setUploadModalVisible(false)}
                >
                    <PostUpload
                        onSubmit={handleSubmitPost}
                        onCancel={() => setUploadModalVisible(false)}
                        isLoading={isUploading}
                    />
                </Modal>
            </SafeAreaView>


        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000',
    },
    createButton: {
        padding: 8,
    },
    flatListContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    footerLoader: {
        padding: 16,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    loadingText: {
        marginLeft: 8,
        color: '#666',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
        color: '#666',
    },
    emptySubtext: {
        fontSize: 14,
        marginTop: 8,
        color: '#888',
        textAlign: 'center',
        marginBottom: 20,
    },
    createFirstPostButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    createFirstPostText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    endOfList: {
        padding: 20,
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
    },
    endOfListText: {
        color: '#666',
        fontSize: 14,
    },
});

export default SocialFeed;
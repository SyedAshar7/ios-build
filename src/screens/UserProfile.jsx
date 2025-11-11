import { useState, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    FlatList,
    ActivityIndicator,
    useWindowDimensions,
    SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/useAuthStore';
import { getSpecificUserPosts } from '../api/posts.api';
import { COLORS } from '../utils/appConfig';
import MaterialIcon from '@react-native-vector-icons/material-icons';
import Ionicons from '@react-native-vector-icons/ionicons';

const UserProfile = () => {
    const [activeTab, setActiveTab] = useState('posts');
    const [loading, setLoading] = useState(false);
    const [posts, setPosts] = useState([]);

    const { width } = useWindowDimensions();

    const { authUser: userData } = useAuthStore();

    const navigation = useNavigation();

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const res = await getSpecificUserPosts();
                setPosts(res.data);
            } catch (error) {
                console.log('Error fetching posts data:', error);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleFollow = () => {
        // setUserData(prev => ({
        //     ...prev,
        //     isFollowing: !prev.isFollowing,
        //     followersCount: prev.isFollowing ? prev.followersCount - 1 : prev.followersCount + 1
        // }));
    };

    const handleEditProfile = () => {
        // Navigate to edit profile screen
        //navigation.navigate('EditProfile');
    };

    const handleMessage = () => {
        // Navigate to message screenss
        // navigation.navigate('Chat', { userId: userData.id });
    };

    const handlePostPress = (post) => {
        // Navigate to post detail screen
        //navigation.navigate('PostDetail', { postId: post.id });
    };

    const formatCount = (count) => {
        if (count >= 1000000) {
            return (count / 1000000).toFixed(1) + 'M';
        } else if (count >= 1000) {
            return (count / 1000).toFixed(1) + 'K';
        }
        return count?.toString();
    };

    const renderPostItem = ({ item, index }) => {
        const itemWidth = (width - 4) / 3;

        return (
            <TouchableOpacity
                style={[styles.postItem, { width: itemWidth, height: itemWidth }]}
                onPress={() => handlePostPress(item)}
                activeOpacity={0.7}
            >
                <Image
                    source={{ uri: item.imageVideoUrl }}
                    style={styles.postImage}
                    resizeMode="cover"
                />

                {item.type === 'video' && (
                    <View style={styles.videoIndicator}>
                        <Ionicons name="play" size={16} color="#fff" />
                    </View>
                )}

                <View style={styles.postOverlay}>
                    <View style={styles.postStats}>
                        <View style={styles.stat}>
                            <Ionicons name="heart" size={14} color="#fff" />
                            <Text style={styles.statText}>{formatCount(item.likes.length)}</Text>
                        </View>
                        <View style={styles.stat}>
                            <Ionicons name="chatbubble" size={14} color="#fff" />
                            <Text style={styles.statText}>{formatCount(item.comments.length)}</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderTabContent = () => {
        if (activeTab === 'posts') {
            return (
                <FlatList
                    data={posts}
                    renderItem={renderPostItem}
                    keyExtractor={item => item._id}
                    numColumns={3}
                    scrollEnabled={false}
                    contentContainerStyle={styles.postsGrid}
                    showsVerticalScrollIndicator={false}
                />
            );
        }

        // Add other tabs (reels, tags) here
        return (
            <View style={styles.emptyTab}>
                <Text style={styles.emptyTabText}>No content available</Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <Text style={styles.username}>{userData.fullName}</Text>
                        <TouchableOpacity style={styles.dropdownButton}>
                            <Ionicons name="chevron-down" size={20} color="#000" />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.headerRight}>
                        <TouchableOpacity style={styles.iconButton}>
                            <Ionicons name="add-circle-outline" size={24} color="#000" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.iconButton}>
                            <Ionicons name="menu" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Profile Info Section */}
                <View style={styles.profileSection}>
                    {/* Profile Image and Stats */}
                    <View style={styles.topSection}>
                        <View style={styles.profileImageContainer}>
                            <Image
                                source={{ uri: userData.avatar }}
                                style={styles.profileImage}
                            />
                            {userData.isPrivate && (
                                <View style={styles.privateBadge}>
                                    <Ionicons name="lock-closed" size={12} color="#fff" />
                                </View>
                            )}
                        </View>

                        <View style={styles.statsContainer}>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{formatCount(userData?.postsCount) || '0'}</Text>
                                <Text style={styles.statLabel}>Posts</Text>
                            </View>
                            <TouchableOpacity style={styles.statItem}>
                                <Text style={styles.statNumber}>{formatCount(userData?.followersCount) || '0'}</Text>
                                <Text style={styles.statLabel}>Followers</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.statItem}>
                                <Text style={styles.statNumber}>{formatCount(userData?.followingCount) || '0'}</Text>
                                <Text style={styles.statLabel}>Following</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Bio */}
                    <View style={styles.bioSection}>
                        <Text style={styles.fullName}>{userData.fullName}</Text>
                        <Text style={styles.bio}>{userData?.bio || 'No bio available'}</Text>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[
                                styles.actionButton,
                                userData?.isFollowing ? styles.followingButton : styles.followButton
                            ]}
                            onPress={handleFollow}
                        >
                            <Text style={[
                                styles.actionButtonText,
                                userData?.isFollowing ? styles.followingButtonText : styles.followButtonText
                            ]}>
                                {userData?.isFollowing ? 'Following' : 'Follow'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, styles.messageButton]}
                            onPress={handleMessage}
                        >
                            <Text style={styles.messageButtonText}>Message</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, styles.editButton]}
                            onPress={handleEditProfile}
                        >
                            <Ionicons name="person-add" size={16} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {/* Highlights Stories */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.highlightsScroll}
                        contentContainerStyle={styles.highlightsContainer}
                    >
                        {[1, 2, 3, 4].map((item) => (
                            <TouchableOpacity key={item} style={styles.highlightItem}>
                                <View style={styles.highlightCircle}>
                                    <View style={styles.highlightAdd}>
                                        <Ionicons name="add" size={16} color="#fff" />
                                    </View>
                                </View>
                                <Text style={styles.highlightText}>New</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Tabs */}
                <View style={styles.tabsContainer}>
                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'posts' && styles.activeTab]}
                        onPress={() => setActiveTab('posts')}
                    >
                        <MaterialIcon
                            name="grid-on"
                            size={24}
                            color={activeTab === 'posts' ? '#000' : '#666'}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'reels' && styles.activeTab]}
                        onPress={() => setActiveTab('reels')}
                    >
                        <Ionicons
                            name="play-circle"
                            size={24}
                            color={activeTab === 'reels' ? '#000' : '#666'}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tab, activeTab === 'tags' && styles.activeTab]}
                        onPress={() => setActiveTab('tags')}
                    >
                        <Ionicons
                            name="person"
                            size={24}
                            color={activeTab === 'tags' ? '#000' : '#666'}
                        />
                    </TouchableOpacity>
                </View>

                {/* Tab Content */}
                {renderTabContent()}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollView: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#dbdbdb',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    username: {
        fontSize: 20,
        fontWeight: '700',
        color: '#000',
    },
    dropdownButton: {
        padding: 4,
        marginLeft: 4,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconButton: {
        padding: 4,
        marginLeft: 16,
    },
    profileSection: {
        padding: 16,
    },
    topSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    profileImageContainer: {
        position: 'relative',
        marginRight: 20,
    },
    profileImage: {
        width: 86,
        height: 86,
        borderRadius: 43,
        borderWidth: 2,
        borderColor: '#e0e0e0',
    },
    privateBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: COLORS.primary,
        borderRadius: 8,
        padding: 2,
    },
    statsContainer: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
    },
    statLabel: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    bioSection: {
        marginBottom: 12,
    },
    fullName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 2,
    },
    bio: {
        fontSize: 14,
        color: '#333',
        lineHeight: 18,
    },
    actionButtons: {
        flexDirection: 'row',
        marginBottom: 16,
        gap: 8,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    followButton: {
        backgroundColor: COLORS.primary,
    },
    followingButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#dbdbdb',
    },
    messageButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#dbdbdb',
        flex: 1,
    },
    editButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#dbdbdb',
        flex: 0.3,
    },
    actionButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    followButtonText: {
        color: '#fff',
    },
    followingButtonText: {
        color: '#000',
    },
    messageButtonText: {
        color: '#000',
        fontWeight: '600',
    },
    highlightsScroll: {
        marginBottom: 16,
    },
    highlightsContainer: {
        paddingRight: 16,
    },
    highlightItem: {
        alignItems: 'center',
        marginRight: 16,
    },
    highlightCircle: {
        width: 68,
        height: 68,
        borderRadius: 34,
        borderWidth: 2,
        borderColor: '#dbdbdb',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    highlightAdd: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    highlightText: {
        fontSize: 12,
        color: '#333',
    },
    tabsContainer: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#dbdbdb',
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: 'transparent',
    },
    activeTab: {
        borderTopColor: '#000',
    },
    postsGrid: {
        flexGrow: 1,
    },
    postItem: {
        margin: 0.5,
        backgroundColor: '#f8f8f8',
        position: 'relative',
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    videoIndicator: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: 4,
        padding: 4,
    },
    postOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
        opacity: 0,
    },
    postStats: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 8,
    },
    statText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
    emptyTab: {
        padding: 40,
        alignItems: 'center',
    },
    emptyTabText: {
        fontSize: 16,
        color: '#666',
    },
});

export default UserProfile;
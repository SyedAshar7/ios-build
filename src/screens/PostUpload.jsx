import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    ScrollView,
    ActivityIndicator,
    useWindowDimensions,
    KeyboardAvoidingView,
    Platform,
    Modal
} from 'react-native';
import { COLORS } from '../utils/appConfig';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import MaterialIcon from '@react-native-vector-icons/material-icons';
import Ionicons from '@react-native-vector-icons/ionicons';
import usePermissions from '../hooks/usePermissions';
import PermissionRequest from '../components/PermissionRequest';
import Video from 'react-native-video';

const PostUpload = ({ onSubmit, onCancel, isLoading = false }) => {
    const [content, setContent] = useState('');
    const [media, setMedia] = useState(null);
    const [mediaType, setMediaType] = useState(null);
    const [showPermissionModal, setShowPermissionModal] = useState(false);
    const [isVideoPaused, setIsVideoPaused] = useState(true);
    const [isVideoBuffering, setIsVideoBuffering] = useState(false);
    const videoRef = useRef(null);

    const { width } = useWindowDimensions();

    const {
        checkPermissions,
        requestCameraPermission,
        requestMicrophonePermission,
        showPermissionDeniedAlert,
        RESULTS
    } = usePermissions();

    const checkInitialPermissions = async () => {
        const permissions = await checkPermissions();
        if (permissions) {
            const hasPermissions = permissions.camera === RESULTS.GRANTED && permissions.microphone === RESULTS.GRANTED;
            if (!hasPermissions) setShowPermissionModal(true);
        }
    };

    const handlePermissionsGranted = () => {
        setShowPermissionModal(false);
    };

    const handleMediaSelection = async (action, options, type) => {
        // Check permissions before proceeding
        const cameraStatus = await requestCameraPermission();

        if (type === 'video') {
            const microphoneStatus = await requestMicrophonePermission();
            if (microphoneStatus !== RESULTS.GRANTED) {
                showPermissionDeniedAlert('microphone');
                return;
            }
        }

        if (cameraStatus !== RESULTS.GRANTED) {
            showPermissionDeniedAlert('camera');
            return;
        }

        // Proceed with media selection
        try {
            action(options, (response) => {
                if (response.didCancel) {
                    console.log(`User cancelled ${type} picker`);
                } else if (response.error) {
                    console.error('Media selection error:', response.error);
                    Alert.alert('Error', `Failed to ${type === 'image' ? 'select' : 'record'} ${type}: ${response.error}`);
                } else if (response.assets && response.assets.length > 0) {
                    const asset = response.assets[0];

                    // For videos, check duration and file size to prevent crashes
                    if (type === 'video') {
                        // Check if video duration is available
                        if (asset.duration && asset.duration > 120) { // 2 minutes limit
                            Alert.alert(
                                'Video Too Long',
                                'Please select a video shorter than 2 minutes for better performance.'
                            );
                            return;
                        }

                        // Check file size (rough estimation)
                        if (asset.fileSize && asset.fileSize > 100 * 1024 * 1024) { // 100MB limit
                            Alert.alert(
                                'Video Too Large',
                                'Please select a video smaller than 100MB for better performance.'
                            );
                            return;
                        }
                    }

                    setMedia(asset);
                    setMediaType(type);
                    setIsVideoPaused(type === 'video'); // Pause videos initially
                }
            });
        } catch (error) {
            console.error('Error in media selection:', error);
            Alert.alert('Error', 'An unexpected error occurred while selecting media.');
        }
    };

    useEffect(() => {
        checkInitialPermissions();
    }, []);

    const selectImage = useCallback(() => {
        const options = {
            mediaType: 'photo',
            includeBase64: false,
            maxHeight: 2000,
            maxWidth: 2000,
            quality: 0.8,
        };
        handleMediaSelection(launchImageLibrary, options, 'image');
    }, []);

    const takePhoto = useCallback(() => {
        const options = {
            mediaType: 'photo',
            includeBase64: false,
            maxHeight: 2000,
            maxWidth: 2000,
            quality: 0.8,
            saveToPhotos: true,
        };
        handleMediaSelection(launchCamera, options, 'image');
    }, []);

    const selectVideo = useCallback(() => {
        const options = {
            mediaType: 'video',
            includeBase64: false,
            quality: 0.8,
            videoQuality: 'high',
            durationLimit: 120, // 2 minutes limit
        };
        handleMediaSelection(launchImageLibrary, options, 'video');
    }, []);

    const recordVideo = useCallback(() => {
        const options = {
            mediaType: 'video',
            includeBase64: false,
            quality: 0.8,
            videoQuality: 'high',
            durationLimit: 60, // 1 minute limit for recording
            saveToPhotos: true,
        };
        handleMediaSelection(launchCamera, options, 'video');
    }, []);

    const removeMedia = useCallback(() => {
        setMedia(null);
        setMediaType(null);
        setIsVideoPaused(true);
    }, []);

    const toggleVideoPlayback = useCallback(() => {
        setIsVideoPaused(!isVideoPaused);
    }, [isVideoPaused]);

    const handleVideoLoadStart = useCallback(() => {
        setIsVideoBuffering(true);
    }, []);

    const handleVideoLoad = useCallback(() => {
        setIsVideoBuffering(false);
    }, []);

    const handleVideoError = useCallback((error) => {
        console.error('Video error:', error);
        setIsVideoBuffering(false);
        Alert.alert('Video Error', 'Failed to load the video. Please try another video.');
    }, []);

    const handleSubmit = useCallback(() => {
        if (!media) {
            Alert.alert('Error', 'Please add an image or video to your post');
            return;
        }

        const postData = {
            content: content.trim(),
            contentType: mediaType.toUpperCase(),
            media: media,
        };

        onSubmit(postData);
    }, [content, media, mediaType, onSubmit]);

    const handleContentChange = useCallback((text) => {
        setContent(text);
    }, []);

    // Memoized media preview
    const renderMediaPreview = useMemo(() => {
        if (!media) return null;

        if (mediaType === 'image') {
            return (
                <View style={styles.mediaPreviewContainer}>
                    <Image
                        source={{ uri: media.uri }}
                        style={[styles.mediaPreview, { width: width - 32 }]}
                        resizeMode="cover"
                    />
                    <TouchableOpacity style={styles.removeMediaButton} onPress={removeMedia}>
                        <Ionicons name="close-circle" size={28} color="#fff" />
                    </TouchableOpacity>
                </View>
            );
        } else if (mediaType === 'video') {
            return (
                <View style={styles.mediaPreviewContainer}>
                    <Video
                        ref={videoRef}
                        source={{ uri: media.uri }}
                        style={[styles.mediaPreview, { width: width - 32 }]}
                        resizeMode="cover"
                        paused={isVideoPaused}
                        onLoadStart={handleVideoLoadStart}
                        onLoad={handleVideoLoad}
                        onError={handleVideoError}
                        onBuffer={({ isBuffering }) => setIsVideoBuffering(isBuffering)}
                        repeat={false}
                        muted={false}
                    />
                    <TouchableOpacity style={styles.removeMediaButton} onPress={removeMedia}>
                        <Ionicons name="close-circle" size={28} color="#fff" />
                    </TouchableOpacity>

                    {/* Video controls overlay */}
                    <TouchableOpacity
                        style={styles.videoOverlay}
                        onPress={toggleVideoPlayback}
                        activeOpacity={0.8}
                    >
                        {isVideoPaused && (
                            <View style={styles.playButtonContainer}>
                                <Ionicons name="play-circle" size={50} color="#fff" />
                                <Text style={styles.playButtonText}>Tap to Play</Text>
                            </View>
                        )}

                        {!isVideoPaused && isVideoBuffering && (
                            <View style={styles.bufferingContainer}>
                                <ActivityIndicator size="large" color="#fff" />
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            );
        }
        return null;
    }, [media, mediaType, width, removeMedia, isVideoPaused, isVideoBuffering,
        handleVideoLoadStart, handleVideoLoad, handleVideoError, toggleVideoPlayback]);

    // Memoized character count
    const characterCount = useMemo(() => `${content.length}/2000`, [content.length]);

    // Memoized button disabled state
    const isPostButtonDisabled = useMemo(() => isLoading || !media, [isLoading, media]);

    // Memoized media buttons
    const mediaButtons = useMemo(() => [
        {
            icon: 'image-outline',
            color: '#45c465',
            text: 'Gallery',
            onPress: selectImage,
            IconComponent: Ionicons,
        },
        {
            icon: 'camera-outline',
            color: '#e74c3c',
            text: 'Camera',
            onPress: takePhoto,
            IconComponent: Ionicons,
        },
        {
            icon: 'videocam-outline',
            color: '#9b59b6',
            text: 'Video',
            onPress: selectVideo,
            IconComponent: Ionicons,
        },
        {
            icon: 'videocam',
            color: '#3498db',
            text: 'Record',
            onPress: recordVideo,
            IconComponent: MaterialIcon,
        },
    ], [selectImage, takePhoto, selectVideo, recordVideo]);

    return (
        <>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <Text style={styles.title}>Create Post</Text>
                        <TouchableOpacity
                            onPress={handleSubmit}
                            style={[styles.postButton, isPostButtonDisabled && styles.postButtonDisabled]}
                            disabled={isPostButtonDisabled}
                        >
                            {isLoading ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.postText}>Post</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Content Input */}
                    <TextInput
                        style={styles.contentInput}
                        placeholder="Add a caption (optional)"
                        placeholderTextColor="#888"
                        multiline
                        value={content}
                        onChangeText={handleContentChange}
                        maxLength={2000}
                    />

                    {/* Media Preview */}
                    {renderMediaPreview}

                    {/* Character Count */}
                    <Text style={styles.charCount}>
                        {characterCount}
                    </Text>

                    {/* Media Options */}
                    <View style={styles.mediaOptions}>
                        <Text style={styles.mediaOptionsTitle}>Add Media</Text>
                        <View style={styles.mediaButtons}>
                            {mediaButtons.map((button, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={styles.mediaButton}
                                    onPress={button.onPress}
                                    disabled={isLoading}
                                >
                                    <button.IconComponent
                                        name={button.icon}
                                        size={24}
                                        color={isLoading ? '#ccc' : button.color}
                                    />
                                    <Text style={[
                                        styles.mediaButtonText,
                                        isLoading && styles.mediaButtonTextDisabled
                                    ]}>
                                        {button.text}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Instructions */}
                    <View style={styles.instructions}>
                        <Text style={styles.instructionsText}>
                            Select an image or video from your gallery, or capture a new one
                        </Text>
                        <Text style={[styles.instructionsText, styles.videoLimitText]}>
                            Video limit: 2 minutes for better performance
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <Modal
                visible={showPermissionModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowPermissionModal(false)}
            >
                <PermissionRequest onPermissionsGranted={handlePermissionsGranted} />
            </Modal>
        </>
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
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    cancelButton: {
        padding: 8,
    },
    cancelText: {
        fontSize: 16,
        color: COLORS.error,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    postButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    postButtonDisabled: {
        backgroundColor: '#ccc',
    },
    postText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    contentInput: {
        padding: 16,
        fontSize: 16,
        minHeight: 100,
        textAlignVertical: 'top',
        color: '#333',
    },
    charCount: {
        textAlign: 'right',
        paddingHorizontal: 16,
        paddingBottom: 16,
        color: '#888',
        fontSize: 12,
    },
    mediaOptions: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
    },
    mediaOptionsTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 16,
        color: '#333',
    },
    mediaButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
    },
    mediaButton: {
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#f8f9fa',
        minWidth: 80,
        marginBottom: 8,
    },
    mediaButtonText: {
        marginTop: 4,
        fontSize: 12,
        color: '#333',
    },
    mediaButtonTextDisabled: {
        color: '#ccc',
    },
    mediaPreviewContainer: {
        margin: 16,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    mediaPreview: {
        height: 200,
        borderRadius: 12,
        backgroundColor: '#f0f0f0',
    },
    removeMediaButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 14,
        zIndex: 10,
    },
    videoOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    playButtonContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    playButtonText: {
        color: '#fff',
        marginTop: 8,
        fontSize: 14,
        fontWeight: '500',
    },
    bufferingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    instructions: {
        padding: 16,
        paddingTop: 0,
    },
    instructionsText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    videoLimitText: {
        marginTop: 8,
        color: '#e74c3c',
        fontWeight: '500',
    },
});

export default React.memo(PostUpload);
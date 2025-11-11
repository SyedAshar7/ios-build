import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../utils/appConfig';
import { launchImageLibrary } from 'react-native-image-picker';
import { CountryPicker } from "react-native-country-codes-picker";
import { showMessage } from 'react-native-flash-message';
import { getUserProfileByPhoneNumber } from '../services/profile.services';
import { uploadImageToCloudinary } from '../utils/cloudinary';
import { useAuth } from '../context/AuthContext';
import MaterialIcon from '@react-native-vector-icons/material-icons';
import chatServices from '../services/chat.services';

const AddGroupOrPrivateChat = () => {
    const [chatType, setChatType] = useState(null);
    const [showCountryPicker, setShowCountryPicker] = useState(false);
    const [countryCode, setCountryCode] = useState('+1');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [groupMembers, setGroupMembers] = useState([]);
    const [groupMembersNames, setGroupMembersNames] = useState([]);
    const [newMemberPhone, setNewMemberPhone] = useState('');
    const [groupName, setGroupName] = useState('');
    const [groupAvatar, setGroupAvatar] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    const navigation = useNavigation();

    const { user } = useAuth();

    // Handle private chat creation
    const handlePrivateChat = () => {
        setChatType('private');
        setPhoneNumber('');
    };

    // Handle group chat creation
    const handleGroupChat = () => {
        setChatType('group');
        setGroupMembers([]);
        setNewMemberPhone('');
        setGroupName('');
        setGroupAvatar(null);
    };

    // Add member to group
    const addGroupMember = async () => {
        if (newMemberPhone.trim()) {
            const fullPhoneNumber = countryCode + newMemberPhone;
            // Check if member already exists
            if (!groupMembers.includes(fullPhoneNumber)) {
                const res = await getUserProfileByPhoneNumber(fullPhoneNumber);

                if (!res) {
                    showMessage({
                        type: 'danger',
                        message: "User with this phone number does not exist."
                    });
                    return;
                }

                if (res.id === user.id) {
                    showMessage({
                        type: 'danger',
                        message: "You cannot add yourself as a group member."
                    });
                    return;
                }

                setGroupMembers([...groupMembers, res.id]);
                setGroupMembersNames([...groupMembersNames, res.full_name]);
                setNewMemberPhone('');
            }
        }
    };

    // Remove member from group
    const removeGroupMember = (index) => {
        const updatedMembers = [...groupMembers];
        updatedMembers.splice(index, 1);
        const updatedNames = [...groupMembersNames];
        updatedNames.splice(index, 1);
        setGroupMembersNames(updatedNames);
        setGroupMembers(updatedMembers);
    };

    // Create private chat
    const createPrivateChat = async () => {
        if (phoneNumber.trim()) {
            const fullPhoneNumber = countryCode + phoneNumber;

            const res = await chatServices.getOrCreateChat(fullPhoneNumber);

            if (res.success) {
                showMessage({
                    type: 'success',
                    message: res.message
                });

                navigation.replace('ChatList');
            } else {
                showMessage({
                    type: 'danger',
                    message: res.message
                });
            }
        }
    };

    // Create group chat
    const createGroupChat = async () => {
        if (groupMembers.length > 0 && groupName.trim()) {
            let url = null;

            if (groupAvatar) {
                setUploadingImage(true);
                try {
                    const avatarUrl = await uploadImageToCloudinary(groupAvatar);
                    url = avatarUrl;
                } catch (error) {
                    showMessage({
                        type: 'danger',
                        message: "Failed to upload group image. Please try again."
                    });
                    setUploadingImage(false);
                    return;
                }
                setUploadingImage(false);
            }

            const res = await chatServices.createGroupChat({ name: groupName, members: groupMembers, avatarUrl: url });

            if (res.success) {
                showMessage({
                    type: 'success',
                    message: res.message
                });

                navigation.replace('ChatList');
            } else {
                showMessage({
                    type: 'danger',
                    message: res.message
                });
            }
        }
    };

    // Go back to main screen
    const goBack = () => {
        if (chatType) {
            setChatType(null);
            setPhoneNumber('');
            setGroupMembers([]);
            setNewMemberPhone('');
            setGroupName('');
            setGroupAvatar(null);
        } else {
            navigation.replace('ChatList');
        }
    };

    // Pick group image
    const pickGroupImage = async () => {
        try {
            const result = await launchImageLibrary({
                mediaType: 'photo',
                quality: 0.7,
                maxWidth: 500,
                maxHeight: 500,
            });

            if (!result.didCancel && result.assets && result.assets[0].uri) {
                setGroupAvatar(result.assets[0]);
            }
        } catch (error) {
            console.log('Image picker error:', error);
            showMessage({
                type: 'danger',
                message: "Failed to pick image. Please try again."
            });
        }
    };

    // Remove group image
    const removeGroupImage = () => {
        setGroupAvatar(null);
    };

    // Country picker header component
    const ListHeaderComponent = () => {
        return (
            <View style={styles.countryPickerHeader}>
                <Text style={styles.countryPickerHeaderText}>Select Country Code</Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={goBack}>
                        <MaterialIcon name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>
                        {chatType === 'private'
                            ? 'New Private Chat'
                            : chatType === 'group'
                                ? 'New Group Chat'
                                : 'Create Chat or Group'}
                    </Text>
                    <View style={styles.headerPlaceholder} />
                </View>

                {!chatType ? (
                    <View style={styles.innerContainer}>
                        <View style={styles.buttonsContainer}>
                            <TouchableOpacity
                                style={styles.button}
                                onPress={handlePrivateChat}
                            >
                                <MaterialIcon
                                    name="person-add"
                                    size={24}
                                    color="#fff"
                                    style={styles.buttonIcon}
                                />
                                <Text style={styles.buttonText}>New Private Chat</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.button} onPress={handleGroupChat}>
                                <MaterialIcon
                                    name="group-add"
                                    size={24}
                                    color="#fff"
                                    style={styles.buttonIcon}
                                />
                                <Text style={styles.buttonText}>New Group Chat</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : chatType === 'private' ? (
                    // Private Chat View
                    <View style={styles.content}>
                        <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
                            <View style={styles.illustrationContainer}>
                                <MaterialIcon name="chat" size={80} color={COLORS.primary} />
                                <Text style={styles.illustrationText}>Start a private conversation</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Phone Number</Text>
                                <View style={styles.phoneInputContainer}>
                                    <TouchableOpacity
                                        style={styles.countryCodeButton}
                                        onPress={() => setShowCountryPicker(true)}
                                    >
                                        <Text style={styles.countryCodeText}>{countryCode}</Text>
                                        <MaterialIcon name="arrow-drop-down" size={20} color="#666" />
                                    </TouchableOpacity>
                                    <TextInput
                                        style={styles.phoneInput}
                                        placeholder="Enter phone number"
                                        value={phoneNumber}
                                        onChangeText={setPhoneNumber}
                                        keyboardType="phone-pad"
                                        autoFocus
                                    />
                                </View>
                            </View>

                            <TouchableOpacity
                                style={[styles.primaryButton, !phoneNumber.trim() && styles.primaryButtonDisabled]}
                                onPress={createPrivateChat}
                                disabled={!phoneNumber.trim()}
                            >
                                <Text style={styles.primaryButtonText}>Create Private Chat</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                ) : (
                    // Group Chat View
                    <View style={styles.content}>
                        <View style={styles.formContainer}>
                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.illustrationContainer}>
                                    <MaterialIcon name="groups" size={80} color={COLORS.primary} />
                                    <Text style={styles.illustrationText}>Create a group chat</Text>
                                </View>

                                {/* Group Avatar */}
                                <View style={styles.avatarSection}>
                                    <Text style={styles.inputLabel}>Group Image (Optional)</Text>
                                    <View style={styles.avatarContainer}>
                                        {groupAvatar ? (
                                            <View style={styles.avatarPreview}>
                                                <Image
                                                    source={{ uri: groupAvatar.uri }}
                                                    style={styles.avatarImage}
                                                />
                                                <TouchableOpacity
                                                    style={styles.removeAvatarButton}
                                                    onPress={removeGroupImage}
                                                >
                                                    <MaterialIcon name="close" size={20} color="#fff" />
                                                </TouchableOpacity>
                                            </View>
                                        ) : (
                                            <TouchableOpacity
                                                style={styles.avatarPlaceholder}
                                                onPress={pickGroupImage}
                                            >
                                                <MaterialIcon name="camera-alt" size={30} color="#666" />
                                                <Text style={styles.avatarPlaceholderText}>Add Group Image</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>

                                {/* Group Name Input */}
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Group Name</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        placeholder="Enter group name"
                                        value={groupName}
                                        onChangeText={setGroupName}
                                    />
                                </View>

                                {/* Members Section */}
                                <View style={styles.membersSection}>
                                    <View style={styles.sectionHeader}>
                                        <Text style={styles.sectionTitle}>Group Members</Text>
                                        <Text style={styles.memberCount}>({groupMembers.length})</Text>
                                    </View>

                                    {/* Members List */}
                                    {groupMembers.length > 0 ? (
                                        <View style={styles.membersList}>
                                            {groupMembersNames.map((member, index) => (
                                                <View key={index} style={styles.memberChip}>
                                                    <View style={styles.memberInfo}>
                                                        <MaterialIcon name="person" size={16} color="#666" />
                                                        <Text style={styles.memberPhone}>{member}</Text>
                                                    </View>
                                                    <TouchableOpacity
                                                        style={styles.removeMemberButton}
                                                        onPress={() => removeGroupMember(index)}
                                                    >
                                                        <MaterialIcon name="close" size={16} color="#fff" />
                                                    </TouchableOpacity>
                                                </View>
                                            ))}
                                        </View>
                                    ) : (
                                        <View style={styles.emptyState}>
                                            <MaterialIcon name="group-off" size={40} color="#ccc" />
                                            <Text style={styles.emptyStateText}>No members added yet</Text>
                                            <Text style={styles.emptyStateSubtext}>
                                                Add members using the form below
                                            </Text>
                                        </View>
                                    )}

                                    {/* Add Member Form */}
                                    <View style={styles.addMemberForm}>
                                        <Text style={styles.inputLabel}>Add Member</Text>
                                        <View style={styles.addMemberInputContainer}>
                                            <TouchableOpacity
                                                style={styles.countryCodeButton}
                                                onPress={() => setShowCountryPicker(true)}
                                            >
                                                <Text style={styles.countryCodeText}>{countryCode}</Text>
                                                <MaterialIcon name="arrow-drop-down" size={20} color="#666" />
                                            </TouchableOpacity>
                                            <TextInput
                                                style={styles.phoneInput}
                                                placeholder="Enter phone number"
                                                value={newMemberPhone}
                                                onChangeText={setNewMemberPhone}
                                                keyboardType="phone-pad"
                                                onSubmitEditing={addGroupMember}
                                            />
                                            <TouchableOpacity
                                                style={[styles.addButton, !newMemberPhone.trim() && styles.addButtonDisabled]}
                                                onPress={addGroupMember}
                                                disabled={!newMemberPhone.trim()}
                                            >
                                                <MaterialIcon name="add" size={20} color="#fff" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>

                                {/* Create Group Button */}
                                <TouchableOpacity
                                    style={[styles.primaryButton,
                                    (groupMembers.length === 0 || !groupName.trim() || uploadingImage) && styles.primaryButtonDisabled
                                    ]}
                                    onPress={createGroupChat}
                                    disabled={groupMembers.length === 0 || !groupName.trim() || uploadingImage}
                                >
                                    <Text style={styles.primaryButtonText}>
                                        {uploadingImage ? 'Uploading Image...' : `Create Group (${groupMembers.length} ${groupMembers.length === 1 ? 'member' : 'members'})`}
                                    </Text>
                                </TouchableOpacity>
                            </ScrollView>
                        </View>
                    </View>
                )}
            </KeyboardAvoidingView>

            {/* Country Picker Modal */}
            <CountryPicker
                show={showCountryPicker}
                pickerButtonOnPress={(item) => {
                    setCountryCode(item.dial_code);
                    setShowCountryPicker(false);
                }}
                onBackdropPress={() => setShowCountryPicker(false)}
                ListHeaderComponent={ListHeaderComponent}
                enableModalAvoiding={true}
                searchMessage='Search country...'
                style={styles.countryPicker}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    innerContainer: {
        flex: 1,
        padding: 15
    },
    buttonsContainer: {
        flexDirection: 'column',
        gap: 20,
        alignItems: 'flex-start'
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
        paddingVertical: 5,
    },
    buttonIcon: {
        backgroundColor: COLORS.primary,
        padding: 10,
        borderRadius: 25,
    },
    buttonText: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#333',
    },
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        backgroundColor: '#fff',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    headerPlaceholder: {
        width: 32,
    },
    content: {
        flex: 1,
        padding: 20,
    },
    // Selection Screen Styles
    selectionContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    selectionTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1a1a1a',
        textAlign: 'center',
        marginBottom: 40,
    },
    selectionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    selectionTextContainer: {
        flex: 1,
    },
    selectionCardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    selectionCardSubtitle: {
        fontSize: 14,
        color: '#666',
    },
    // Form Styles
    formContainer: {
        flex: 1,
    },
    illustrationContainer: {
        alignItems: 'center',
        paddingVertical: 20,
        marginBottom: 30,
    },
    illustrationText: {
        fontSize: 16,
        color: '#666',
        marginTop: 12,
        textAlign: 'center',
    },
    // Avatar Section Styles
    avatarSection: {
        marginBottom: 24,
    },
    avatarContainer: {
        alignItems: 'center',
        marginTop: 8,
    },
    avatarPreview: {
        position: 'relative',
        alignItems: 'center',
    },
    avatarImage: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: COLORS.primary,
    },
    removeAvatarButton: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: '#f44336',
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    avatarPlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#f8f9fa',
        borderWidth: 2,
        borderColor: '#e9ecef',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarPlaceholderText: {
        marginTop: 8,
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
    inputGroup: {
        marginBottom: 24,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    textInput: {
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#e9ecef',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#1a1a1a',
    },
    phoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    countryCodeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e9ecef',
        marginRight: 12,
        minWidth: 80,
    },
    countryCodeText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1a1a1a',
        marginRight: 4,
    },
    phoneInput: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        borderWidth: 1,
        borderColor: '#e9ecef',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#1a1a1a',
    },
    // Members Section Styles
    membersSection: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginRight: 8,
    },
    memberCount: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    membersList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 20,
    },
    memberChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#e3f2fd',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#bbdefb',
    },
    memberInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 8,
    },
    memberPhone: {
        fontSize: 14,
        color: '#1976d2',
        fontWeight: '500',
        marginLeft: 4,
    },
    removeMemberButton: {
        backgroundColor: '#f44336',
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addMemberForm: {
        marginTop: 8,
    },
    addMemberInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    addButton: {
        backgroundColor: COLORS.primary,
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 12,
    },
    addButtonDisabled: {
        backgroundColor: '#ccc',
    },
    // Button Styles
    primaryButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    primaryButtonDisabled: {
        backgroundColor: '#ccc',
        shadowOpacity: 0,
        elevation: 0,
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    // Empty State Styles
    emptyState: {
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 20,
        backgroundColor: '#fafafa',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        marginBottom: 20,
    },
    emptyStateText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#666',
        marginTop: 12,
        marginBottom: 4,
    },
    emptyStateSubtext: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
    },
    // Country Picker Styles
    countryPicker: {
        modal: {
            height: '80%',
        },
        textInput: {
            height: 48,
            borderRadius: 12,
            paddingHorizontal: 16,
            fontSize: 16,
        },
        countryButton: {
            paddingVertical: 12,
        },
    },
    countryPickerHeader: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        backgroundColor: '#fff',
    },
    countryPickerHeaderText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        textAlign: 'center',
    },
});

export default AddGroupOrPrivateChat;
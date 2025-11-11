import { useState } from 'react';
import { View, Text, Pressable, Modal, StyleSheet, TextInput, FlatList } from 'react-native';
import { COLORS } from '../utils/appConfig';
import { Ionicons } from '@react-native-vector-icons/ionicons';

const ReusableModal = ({
    isVisible,
    onClose,
    modalTitle,
    items = [],
    renderItem,
    showCloseButton = true,
    modalStyle,
    overlayStyle,
    showSearch = false,
    searchPlaceholder = "Search...",
    keyExtractor = (item) => item.value.toString()
}) => {
    const [searchText, setSearchText] = useState('');

    const filteredItems = showSearch
        ? items.filter(item =>
            item.label.toLowerCase().includes(searchText.toLowerCase()))
        : items;

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable
                style={[styles.modalOverlay, overlayStyle]}
                onPress={onClose}
            />

            <View style={[styles.modalContent, modalStyle]}>
                {showCloseButton && (
                    <Pressable
                        style={styles.closeButton}
                        onPress={onClose}
                    >
                        <Ionicons
                            name="close"
                            size={24}
                            color={COLORS.text}
                        />
                    </Pressable>
                )}

                {modalTitle && (
                    <Text style={styles.modalTitle}>{modalTitle}</Text>
                )}

                {showSearch && (
                    <View style={styles.searchContainer}>
                        <Ionicons
                            name="search"
                            size={20}
                            color={COLORS.lightText}
                            style={styles.searchIcon}
                        />
                        <TextInput
                            style={styles.searchInput}
                            placeholder={searchPlaceholder}
                            placeholderTextColor={COLORS.lightText}
                            value={searchText}
                            onChangeText={setSearchText}
                            autoFocus
                        />
                    </View>
                )}

                <FlatList
                    data={filteredItems}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: '80%',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    closeButton: {
        alignSelf: 'flex-end',
        padding: 5,
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 15,
        textAlign: 'center',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.lightBackground,
        borderRadius: 10,
        paddingHorizontal: 15,
        marginBottom: 15,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        color: COLORS.text,
        fontSize: 16,
        paddingVertical: 12,
    },
    listContent: {
        paddingBottom: 20,
    },
});

export default ReusableModal;
import React, { useState } from 'react';
import { View, Text, Pressable, Modal, FlatList, TextInput, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../utils/appConfig';
import Icon from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

export const scale = (size) => (width / 375) * size;

const CustomSelect = ({
    placeholder,
    icon,
    value,
    onValueChange,
    error,
    items,
    disabled,
    rightIcon,
    searchable,
    onSearch,
    searchPlaceholder
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const [searchText, setSearchText] = useState('');

    const handleSearch = (text) => {
        setSearchText(text);
        if (onSearch) {
            onSearch(text);
        }
    };

    const filteredItems = searchable && searchText
        ? items.filter(item =>
            item.label.toLowerCase().includes(searchText.toLowerCase()))
        : items;

    return (
        <View>
            <Pressable
                style={[
                    styles.inputContainer,
                    error && styles.inputError,
                    isFocused && styles.inputFocused,
                    disabled && styles.inputDisabled
                ]}
                onPress={() => !disabled && setIsFocused(true)}
                disabled={disabled}
            >
                {icon && (
                    <Icon
                        name={icon}
                        size={scale(20)}
                        color={error ? COLORS.error : isFocused ? COLORS.primary : COLORS.lightText}
                        style={styles.inputIcon}
                    />
                )}

                <Text style={[styles.selectText, !value && styles.selectPlaceholder]}>
                    {value?.label || placeholder}
                </Text>

                {rightIcon ? (
                    <View style={styles.rightIcon}>
                        {rightIcon}
                    </View>
                ) : (
                    <Icon
                        name={isFocused ? "chevron-up" : "chevron-down"}
                        size={scale(20)}
                        color={error ? COLORS.error : COLORS.lightText}
                        style={styles.rightIcon}
                    />
                )}
            </Pressable>

            {error && (
                <Text style={styles.errorText}>
                    {error}
                </Text>
            )}

            <Modal
                visible={isFocused}
                transparent
                animationType="slide"
                onRequestClose={() => setIsFocused(false)}
            >
                <Pressable
                    style={styles.modalOverlay}
                    onPress={() => setIsFocused(false)}
                />

                <View style={styles.modalContent}>
                    {searchable && (
                        <View style={styles.searchContainer}>
                            <Icon
                                name="search"
                                size={scale(20)}
                                color={COLORS.lightText}
                                style={styles.searchIcon}
                            />
                            <TextInput
                                style={styles.searchInput}
                                placeholder={searchPlaceholder || "Search..."}
                                placeholderTextColor={COLORS.lightText}
                                value={searchText}
                                onChangeText={handleSearch}
                                autoFocus
                            />
                        </View>
                    )}

                    <FlatList
                        data={filteredItems}
                        keyExtractor={(item) => item.value.toString()}
                        renderItem={({ item }) => (
                            <Pressable
                                style={styles.selectItem}
                                onPress={() => {
                                    onValueChange(item);
                                    setIsFocused(false);
                                    setSearchText('');
                                }}
                            >
                                <Text style={[
                                    styles.selectItemText,
                                    value?.value === item.value && styles.selectItemTextSelected
                                ]}>
                                    {item.label}
                                </Text>
                                {value?.value === item.value && (
                                    <Icon
                                        name="check"
                                        size={scale(20)}
                                        color={COLORS.primary}
                                        style={styles.selectItemIcon}
                                    />
                                )}
                            </Pressable>
                        )}
                        contentContainerStyle={styles.selectList}
                    />
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: scale(10),
        paddingHorizontal: scale(15),
        paddingVertical: Platform.OS === 'ios' ? scale(15) : scale(10),
        marginBottom: scale(15),
    },
    inputError: {
        borderColor: COLORS.error,
    },
    inputFocused: {
        borderColor: COLORS.primary,
    },
    inputDisabled: {
        opacity: 0.6,
    },
    inputIcon: {
        marginRight: scale(10),
    },
    selectText: {
        flex: 1,
        color: COLORS.text,
        fontSize: scale(14),
    },
    selectPlaceholder: {
        color: COLORS.lightText,
    },
    rightIcon: {
        marginLeft: scale(10),
    },
    errorText: {
        color: COLORS.error,
        fontSize: scale(12),
        marginTop: scale(-10),
        marginBottom: scale(15),
        marginLeft: scale(10),
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: scale(20),
        borderTopRightRadius: scale(20),
        padding: scale(20),
        maxHeight: '60%',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.lightBackground,
        borderRadius: scale(10),
        paddingHorizontal: scale(15),
        marginBottom: scale(15),
    },
    searchIcon: {
        marginRight: scale(10),
    },
    searchInput: {
        flex: 1,
        color: COLORS.text,
        fontSize: scale(14),
        paddingVertical: scale(12),
    },
    selectList: {
        paddingBottom: scale(20),
    },
    selectItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: scale(15),
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    selectItemText: {
        color: COLORS.text,
        fontSize: scale(14),
    },
    selectItemTextSelected: {
        color: COLORS.primary,
        fontWeight: '600',
    },
    selectItemIcon: {
        marginLeft: scale(10),
    },
});

export default CustomSelect;
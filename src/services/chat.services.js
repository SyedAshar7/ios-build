import { supabase } from "../Config/supabase";
import { getUserProfileByPhoneNumber } from "./profile.services";

class ChatService {
    // Get all chats (direct + group) for current user
    async getChats() {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, message: "Not authenticated." };
        }

        const { data, error } = await supabase
            .from('chat_participants')
            .select(`
                chat_id,
                chats!inner (
                    id,
                    created_at,
                    is_group,
                    group_name,
                    group_avatar_url,
                    created_by
                )
            `)
            .eq('user_id', user.id);

        if (error) {
            return { success: false, message: error.message };
        }

        const chats = await Promise.all(
            data.map(async (item) => {
                const chatId = item.chats.id;
                const isGroup = item.chats.is_group;

                // Get last message
                const { data: lastMessage } = await supabase
                    .from('messages')
                    .select('*')
                    .eq('chat_id', chatId)
                    .order('created_at', { ascending: false })
                    .limit(1)
                    .single();

                if (isGroup) {
                    // Get all participants for group chat
                    const { data: participants } = await supabase
                        .from('chat_participants')
                        .select(`
                            is_admin,
                            profiles (
                                id,
                                full_name,
                                avatar_url,
                                online_status,
                                last_seen
                            )
                        `)
                        .eq('chat_id', chatId);

                    const chatParticipants = participants?.map(p => ({
                        ...(p.profiles),
                        is_admin: p.is_admin
                    })) || [];

                    const { data: groupCreatedBy } = await supabase
                        .from('profiles')
                        .select('id, full_name')
                        .eq('id', item.chats.created_by)
                        .single()

                    return {
                        id: chatId,
                        created_at: item.chats.created_at,
                        is_group: true,
                        group_name: item.chats.group_name,
                        group_avatar_url: item.chats.group_avatar_url,
                        created_by: { id: item.chats.created_by, full_name: groupCreatedBy.full_name },
                        participants: chatParticipants,
                        last_message: lastMessage
                    };
                } else {
                    // Get other user for direct chat
                    const { data: participants } = await supabase
                        .from('chat_participants')
                        .select('user_id, profiles (*)')
                        .eq('chat_id', chatId)
                        .neq('user_id', user.id);

                    return {
                        id: chatId,
                        created_at: item.chats.created_at,
                        is_group: false,
                        other_user: participants?.[0]?.profiles,
                        last_message: lastMessage
                    };
                }
            })
        );

        return chats;
    }

    // Create a group chat
    async createGroupChat(params) {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                return { success: false, message: "Not authenticated." };
            }

            // Create the group chat
            const { data: newChat, error: chatError } = await supabase
                .from('chats')
                .insert({
                    is_group: true,
                    group_name: params.name,
                    group_avatar_url: params.avatarUrl,
                    created_by: user.id,
                })
                .select()
                .single();

            if (chatError) {
                return { success: false, message: chatError.message };
            }

            // Add creator as admin
            const participants = [
                { chat_id: newChat.id, user_id: user.id, is_admin: true },
                // Add other participants as regular members
                ...params.members.map(userId => ({
                    chat_id: newChat.id,
                    user_id: userId,
                    is_admin: false,
                })),
            ];

            const { error: participantsError } = await supabase
                .from('chat_participants')
                .insert(participants);

            if (participantsError) {
                return { success: false, message: participantsError.message };
            }

            return { success: true, message: "Group chat created successfully.", data: { newChatId: newChat.id } };
        } catch (error) {
            console.log('Error creating group chat:', error);
        }
    }

    // Add participant to group chat
    async addParticipant(chatId, userId) {
        const { error } = await supabase
            .from('chat_participants')
            .insert({
                chat_id: chatId,
                user_id: userId,
                is_admin: false,
            });

        if (error) throw error;
    }

    // Remove participant from group chat
    async removeParticipant(chatId, userId) {
        const { error } = await supabase
            .from('chat_participants')
            .delete()
            .eq('chat_id', chatId)
            .eq('user_id', userId);

        if (error) throw error;
    }

    // Leave group chat
    async leaveGroupChat(chatId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const { error } = await supabase
            .from('chat_participants')
            .delete()
            .eq('chat_id', chatId)
            .eq('user_id', user.id);

        if (error) throw error;
    }

    // Update group chat details
    async updateGroupChat(
        chatId,
        updates
    ) {
        const { error } = await supabase
            .from('chats')
            .update(updates)
            .eq('id', chatId);

        if (error) throw error;
    }

    // Make participant admin
    async makeAdmin(chatId, userId) {
        const { error } = await supabase
            .from('chat_participants')
            .update({ is_admin: true })
            .eq('chat_id', chatId)
            .eq('user_id', userId);

        if (error) throw error;
    }

    // Get chat participants
    async getChatParticipants(chatId) {
        const { data, error } = await supabase
            .from('chat_participants')
            .select(`
                is_admin,
                profiles (
                id,
                full_name,
                avatar_url,
                online_status,
                last_seen
                )
            `)
            .eq('chat_id', chatId);

        if (error) throw error;

        return data.map(p => ({
            ...(p.profiles),
            is_admin: p.is_admin
        }));
    }

    // Get messages for a chat
    async getMessages(chatId, limit = 10, offset = 0) {
        try {
            const { data, error } = await supabase
                .from('messages')
                .select(`
                *,
                sender:profiles!sender_id (*)
            `)
                .eq('chat_id', chatId)
                .order('created_at', { ascending: false }) // Get newest first
                .range(offset, offset + limit - 1);

            if (error) throw error;

            // Return data in chronological order (oldest first) for display
            return data.reverse();
        } catch (error) {
            console.log('Error fetching messages:', error);
            throw error;
        }
    }

    // Send a message
    async sendMessage(chatId, content) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Not authenticated');

        const { data, error } = await supabase
            .from('messages')
            .insert({
                chat_id: chatId,
                sender_id: user.id,
                content,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // Update online status
    async updateOnlineStatus(isOnline) {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                return { success: false, message: "Not authenticated." };
            }

            await supabase
                .from('profiles')
                .update({
                    online_status: isOnline,
                    last_seen: new Date().toISOString(),
                })
                .eq('id', user.id);
        } catch (error) {
            console.log('Error updating online status:', error);
        }
    }

    // Update typing status
    async updateTypingStatus(chatId, isTyping) {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                return { success: false, message: "Not authenticated." };
            }

            await supabase
                .from('typing_status')
                .upsert({
                    chat_id: chatId,
                    user_id: user.id,
                    is_typing: isTyping,
                    updated_at: new Date().toISOString(),
                });
        } catch (error) {
            console.log('Error updating typing status:', error);
        }
    }

    // Create or get existing direct chat with user
    async getOrCreateChat(otherUserphoneNumber) {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                return { success: false, message: "Not authenticated." };
            }

            // Check if direct chat exists
            const { data: existingChats } = await supabase
                .from('chat_participants')
                .select('chat_id, chats!inner(is_group)')
                .eq('user_id', user.id);

            const otherUser = await getUserProfileByPhoneNumber(otherUserphoneNumber);

            if (!otherUser) {
                return { success: false, message: "User with this phone number does not exist." };
            }

            if (otherUser.id === user.id) {
                return { success: false, message: "You cannot chat with yourself." };
            }

            if (existingChats) {
                for (const chat of existingChats) {
                    // Skip group chats
                    if (chat.chats.is_group) continue;

                    const { data: otherParticipant } = await supabase
                        .from('chat_participants')
                        .select('user_id')
                        .eq('chat_id', chat.chat_id)
                        .eq('user_id', otherUser.id)
                        .single();

                    if (otherParticipant) {
                        return chat.chat_id;
                    }
                }
            }

            // // Create new direct chat
            const { data: newChat, error: chatError } = await supabase
                .from('chats')
                .insert({ is_group: false })
                .select()
                .single();

            if (chatError) throw chatError;

            await supabase.from('chat_participants').insert([
                { chat_id: newChat.id, user_id: user.id },
                { chat_id: newChat.id, user_id: otherUser.id },
            ]);

            return { success: true, data: { newChatId: newChat.id }, message: "Chat created successfully." };
        } catch (error) {
            console.log(error);
        }
    }

    // Subscribe to new messages
    subscribeToMessages(chatId, callback) {
        return supabase
            .channel(`messages:${chatId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `chat_id=eq.${chatId}`,
                },
                async (payload) => {
                    const { data: sender } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', payload.new.sender_id)
                        .single();

                    callback({ ...payload.new, sender });
                }
            )
            .subscribe();
    }

    // Subscribe to typing status with full_names
    subscribeToTyping(chatId, callback) {
        return supabase
            .channel(`typing:${chatId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'typing_status',
                    filter: `chat_id=eq.${chatId}`,
                },
                async (payload) => {
                    // Fetch full_name for typing indicator
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('full_name')
                        .eq('id', payload.new.user_id)
                        .single();

                    callback({
                        ...payload.new,
                        full_name: profile?.full_name
                    });
                }
            )
            .subscribe();
    }

    // Subscribe to participant changes
    subscribeToParticipants(chatId, callback) {
        return supabase
            .channel(`participants:${chatId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'chat_participants',
                    filter: `chat_id=eq.${chatId}`,
                },
                () => callback()
            )
            .subscribe();
    }
}

export default new ChatService();
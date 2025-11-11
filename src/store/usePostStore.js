import { create } from "zustand";
import { addComment, getPosts, likePost } from "../api/posts.api";

export const usePostStore = create((set, get) => ({
    // State
    posts: [],
    loading: false,
    refreshing: false,
    pagination: {
        currentPage: 1,
        totalPages: 1,
        totalPosts: 0,
        hasNext: false,
        hasPrev: false
    },

    // Actions
    fetchPosts: async (page = 1, isRefreshing = false) => {
        try {
            if (isRefreshing) {
                set({ refreshing: true });
            } else {
                set({ loading: true });
            }

            const response = await getPosts(page);

            if (response.success) {
                const { posts, pagination: paginationData } = response.data;
                const currentPosts = get().posts;

                if (isRefreshing || page === 1) {
                    set({ posts, pagination: paginationData });
                } else {
                    set({
                        posts: [...currentPosts, ...posts],
                        pagination: paginationData
                    });
                }
            }
        } catch (error) {
            console.log('Error fetching posts:', error);
        } finally {
            set({ loading: false, refreshing: false });
        }
    },

    likePost: async (postId, liked) => {
        try {
            // Optimistic update
            set(state => ({
                posts: state.posts.map(post =>
                    post._id === postId
                        ? {
                            ...post,
                            likes: liked ? post.likes + 1 : Math.max(0, post.likes - 1),
                            myLike: liked
                        }
                        : post
                )
            }));

            await likePost(postId, liked ? 'like' : 'unlike');
        } catch (error) {
            console.log('Error liking post:', error);
            // Revert optimistic update on error
            set(state => ({
                posts: state.posts.map(post =>
                    post._id === postId
                        ? {
                            ...post,
                            likes: liked ? Math.max(0, post.likes - 1) : post.likes + 1,
                            myLike: !liked
                        }
                        : post
                )
            }));
        }
    },

    addComment: async (postId, commentData) => {
        try {
            const response = await addComment(postId, commentData);

            if (response.success) {
                set(state => ({
                    posts: state.posts.map(post =>
                        post._id === postId
                            ? {
                                ...post,
                                comments: commentData.parentCommentId
                                    ? post.comments.map(comment =>
                                        comment._id === commentData.parentCommentId
                                            ? {
                                                ...comment,
                                                replies: [...(comment.replies || []), response.data]
                                            }
                                            : comment
                                    )
                                    : [response.data, ...post.comments],
                                commentsCount: post.commentsCount + 1
                            }
                            : post
                    )
                }));

                return true;
            }
            return false;
        } catch (error) {
            console.log('Error adding comment:', error);
            return false;
        }
    },

    likeComment: (postId, commentId, isReply = false, parentCommentId = null) => {
        set(state => ({
            posts: state.posts.map(post =>
                post._id === postId
                    ? {
                        ...post,
                        comments: isReply && parentCommentId
                            ? post.comments.map(comment =>
                                comment._id === parentCommentId
                                    ? {
                                        ...comment,
                                        replies: comment.replies.map(reply =>
                                            reply._id === commentId
                                                ? {
                                                    ...reply,
                                                    likes: reply.isLiked ? reply.likes - 1 : reply.likes + 1,
                                                    isLiked: !reply.isLiked
                                                }
                                                : reply
                                        )
                                    }
                                    : comment
                            )
                            : post.comments.map(comment =>
                                comment._id === commentId
                                    ? {
                                        ...comment,
                                        likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1,
                                        isLiked: !comment.isLiked
                                    }
                                    : comment
                            )
                    }
                    : post
            )
        }));
    },

    // Reset store if needed
    reset: () => set({ posts: [], loading: false, refreshing: false, pagination: {} })
}));
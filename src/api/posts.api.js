import { handleResponse } from "../utils/handleResponse.js";
import { getToken } from "../utils/tokenStorage.js";
import { BASE_URL } from "../utils/appConfig.js";

const postsUrl = `${BASE_URL}/posts`;

export const getPosts = async (page) => {
    try {
        const token = await getToken();
        const response = await fetch(postsUrl + `?page=${page}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while getting posts:', error);
        throw error;
    }
};

export const createPost = async (post) => {
    try {
        const token = await getToken();
        const response = await fetch(postsUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(post)
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while creating post:', error);
        throw error;
    }
};

export const likePost = async (postId, action) => {
    try {
        const token = await getToken();
        await fetch(`${postsUrl}/like-post/${postId}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ action })
        });
    } catch (error) {
        console.log('Error while liking post:', error);
        throw error;
    }
};

export const addComment = async (postId, commentData) => {
    try {
        const token = await getToken();
        const response = await fetch(`${postsUrl}/add-comment`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ commentData, postId })
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while adding comment:', error);
        throw error;
    }
}

export const likeComment = async (commentId, action) => {
    try {
        const token = await getToken();
        const response = await fetch(`${postsUrl}/like-comment`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ commentId, action })
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while liking comment:', error);
        throw error;
    }
}

export const addReply = async (commentId, replyData, postId) => {
    try {
        const token = await getToken();
        const response = await fetch(`${postsUrl}/add-reply`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ commentId, replyData, postId })
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while adding reply:', error);
        throw error;
    }
}

export const getSpecificUserPosts = async () => {
    try {
        const token = await getToken();
        const response = await fetch(`${postsUrl}/user-posts`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            }
        });
        return handleResponse(response);
    } catch (error) {
        console.log('Error while getting user posts:', error);
        throw error;
    }
}
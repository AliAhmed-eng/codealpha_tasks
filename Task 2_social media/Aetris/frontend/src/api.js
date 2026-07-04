const API_BASE = "/api";

async function request(endpoint, options = {}) {
    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json", ...options.headers };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
    });

    let data;
    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        const text = await res.text();
        if (text) {
            try {
                data = JSON.parse(text);
            } catch {
                data = { message: text };
            }
        } else {
            data = { message: null };
        }
    } else {
        data = { message: await res.text() || null };
    }

    if (!res.ok) {
        const fallbackMsg = `Request failed (Status ${res.status})`;
        console.error(`[API] ${options.method || "GET"} ${endpoint} → ${res.status}:`, data);
        const error = new Error(data.message || fallbackMsg);
        error.status = res.status;
        error.data = data;
        throw error;
    }

    return data;
}

export const authApi = {
    register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),

    login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),

    getMe: () => request("/auth/me")
};

export const uploadApi = {
    uploadImage: (file) => {
        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("image", file);
        const headers = {};
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }
        return fetch(`${API_BASE}/upload`, {
            method: "POST",
            headers,
            body: formData
        }).then(async (res) => {
            const data = await res.json();
            if (!res.ok) {
                const error = new Error(data.message || "Upload failed");
                error.status = res.status;
                error.data = data;
                throw error;
            }
            return data;
        });
    },
    uploadVoice: (file) => {
        const token = localStorage.getItem("token");
        const formData = new FormData();
        formData.append("voice", file);
        const headers = {};
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }
        return fetch(`${API_BASE}/upload/voice`, {
            method: "POST",
            headers,
            body: formData
        }).then(async (res) => {
            const data = await res.json();
            if (!res.ok) {
                const error = new Error(data.message || "Voice upload failed");
                error.status = res.status;
                error.data = data;
                throw error;
            }
            return data;
        });
    }
};

export const usersApi = {
    getById: (id) => request(`/users/${id}`),

    updateProfile: (body) => request("/users/me", { method: "PUT", body: JSON.stringify(body) }),

    search: (q) => request(`/users/search?q=${encodeURIComponent(q)}`)
};

export const commentsApi = {
    getByPost: (postId) => request(`/comments/post/${postId}`),

    create: (body) => request("/comments", { method: "POST", body: JSON.stringify(body) }),

    update: (id, body) => request(`/comments/${id}`, { method: "PUT", body: JSON.stringify(body) }),

    delete: (id) => request(`/comments/${id}`, { method: "DELETE" }),

    pin: (id) => request(`/comments/${id}/pin`, { method: "PUT" }),

    unpin: (id) => request(`/comments/${id}/pin`, { method: "DELETE" })
};

export const commentLikesApi = {
    like: (commentId) => request(`/comments/${commentId}/like`, { method: "POST" }),

    unlike: (commentId) => request(`/comments/${commentId}/like`, { method: "DELETE" })
};

export const likesApi = {
    like: (postId) => request(`/posts/${postId}/like`, { method: "POST" }),

    unlike: (postId) => request(`/posts/${postId}/like`, { method: "DELETE" }),

    getByPost: (postId) => request(`/posts/${postId}/likes`)
};

export const followsApi = {
    follow: (userId) => request(`/users/${userId}/follow`, { method: "POST" }),

    unfollow: (userId) => request(`/users/${userId}/follow`, { method: "DELETE" }),

    getFollowers: (userId) => request(`/users/${userId}/followers`),

    getFollowing: (userId) => request(`/users/${userId}/following`),

    getMutualFollowers: (userId) => request(`/users/${userId}/mutual-followers`)
};

export const postsApi = {
    getAll: () => request("/posts"),

    getFeed: () => request("/feed"),

    getById: (id) => request(`/posts/${id}`),

    getByUser: (userId) => request(`/users/${userId}/posts`),

    search: (q) => request(`/posts/search?q=${encodeURIComponent(q)}`),

    create: (body) => request("/posts", { method: "POST", body: JSON.stringify(body) }),

    update: (id, body) => request(`/posts/${id}`, { method: "PUT", body: JSON.stringify(body) }),

    delete: (id) => request(`/posts/${id}`, { method: "DELETE" })
};

export const repostsApi = {
    repost: (postId) => request(`/posts/${postId}/repost`, { method: "POST" }),

    unrepost: (postId) => request(`/posts/${postId}/repost`, { method: "DELETE" }),

    getByPost: (postId) => request(`/posts/${postId}/reposts`)
};

export const notificationsApi = {
    getAll: (params) => request(`/notifications?${new URLSearchParams(params)}`),

    getUnreadCount: () => request("/notifications/unread-count"),

    markAsRead: (id) => request(`/notifications/${id}/read`, { method: "PUT" }),

    delete: (id) => request(`/notifications/${id}`, { method: "DELETE" })
};

export const bookmarksApi = {
    bookmark: (postId) => request(`/posts/${postId}/bookmark`, { method: "POST" }),

    unbookmark: (postId) => request(`/posts/${postId}/bookmark`, { method: "DELETE" }),

    getMyBookmarks: () => request("/users/me/bookmarks")
};

export const messagesApi = {
    getConversations: () => request("/messages/conversations"),

    getUnreadCount: () => request("/messages/conversations/unread-count"),

    getOrCreateConversation: (userId) => request("/messages/conversations", { method: "POST", body: JSON.stringify({ userId }) }),

    getMessages: (conversationId, params) => request(`/messages/conversations/${conversationId}/messages?${new URLSearchParams(params)}`)
};

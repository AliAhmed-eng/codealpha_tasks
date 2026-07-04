import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useFollow } from "../context/FollowContext";
import { bookmarksApi } from "../api";
import PostCard from "../components/PostCard";

export default function BookmarksPage() {
    const { user } = useAuth();
    const { setFollowBatch } = useFollow();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchBookmarks = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await bookmarksApi.getMyBookmarks();
            const fetched = res.data.posts;
            setPosts(fetched);
            setFollowBatch(
                fetched.map((p) => ({ userId: p.userId, isFollowing: p.isFollowing }))
            );
        } catch (err) {
            setError(err.message || "Failed to load bookmarks.");
        } finally {
            setLoading(false);
        }
    }, [setFollowBatch]);

    useEffect(() => {
        fetchBookmarks();
    }, [fetchBookmarks]);

    return (
        <div className="bookmarks-page">
            <div className="bookmarks-header">
                <h2>Bookmarks</h2>
            </div>
            {error && <div className="form-error">{error}</div>}
            {loading ? (
                <div className="loading-screen">
                    <div className="spinner" />
                    <span>Loading bookmarks...</span>
                </div>
            ) : posts.length === 0 ? (
                <div className="empty-state-card">
                    <div className="empty-state-icon">🔖</div>
                    <h3>No bookmarks yet</h3>
                    <p>Save posts to read later by tapping the bookmark icon.</p>
                </div>
            ) : (
                <div className="posts-list">
                    {posts.map((post) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            currentUser={user}
                            onPostUpdated={fetchBookmarks}
                            onPostDeleted={fetchBookmarks}
                            onFeedRefresh={fetchBookmarks}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

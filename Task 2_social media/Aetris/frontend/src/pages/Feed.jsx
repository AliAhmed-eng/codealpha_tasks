import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useFollow } from "../context/FollowContext";
import { useLocation } from "react-router-dom";
import { postsApi } from "../api";
import PostCard from "../components/PostCard";
import CreatePost from "../components/CreatePost";

export default function Feed() {
    const { user } = useAuth();
    const { setFollowBatch } = useFollow();
    const location = useLocation();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const scrolledRef = useRef(false);

    const fetchFeed = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await postsApi.getFeed();
            const fetched = res.data.posts;
            setPosts(fetched);
            setFollowBatch(
                fetched.map((p) => ({ userId: p.userId, isFollowing: p.isFollowing }))
            );
        } catch (err) {
            setError(err.message || "Failed to load feed.");
        } finally {
            setLoading(false);
        }
    }, [setFollowBatch]);

    useEffect(() => {
        fetchFeed();
    }, [fetchFeed]);

    const scrollToPostId = location.state?.scrollToPost;
    const highlightCommentId = location.state?.highlightCommentId;

    useEffect(() => {
        if (loading || scrolledRef.current || !posts.length) return;
        if (!scrollToPostId) return;
        scrolledRef.current = true;
        setTimeout(() => {
            const el = document.getElementById(`post-${scrollToPostId}`);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 200);
    }, [loading, posts, scrollToPostId]);

    return (
        <div className="feed-page">
            <CreatePost onPostCreated={fetchFeed} />
            {error && <div className="form-error">{error}</div>}
            {loading ? (
                <div className="loading-screen">
                    <div className="spinner" />
                    <span>Loading feed...</span>
                </div>
            ) : posts.length === 0 ? (
                <div className="empty-state-card">
                    <div className="empty-state-icon">📝</div>
                    <h3>No posts yet</h3>
                    <p>Be the first to share something!</p>
                </div>
            ) : (
                <div className="posts-list">
                    {posts.map((post) => (
                        <div key={post.id} id={`post-${post.id}`}>
                            <PostCard
                                post={post}
                                currentUser={user}
                                onPostUpdated={fetchFeed}
                                onPostDeleted={fetchFeed}
                                onFeedRefresh={fetchFeed}
                                highlightCommentId={post.id === scrollToPostId ? highlightCommentId : null}
                                isFirstPost={posts[0]?.id === post.id}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

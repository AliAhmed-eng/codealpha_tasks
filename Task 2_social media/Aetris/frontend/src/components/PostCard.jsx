import { Suspense, lazy, memo, useState, useEffect, useRef } from "react";
import { postsApi, likesApi, repostsApi, bookmarksApi } from "../api";
import { Link } from "react-router-dom";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";
import { useFollow } from "../context/FollowContext";
import { timeAgo } from "../utils/dateUtils";

const CommentSection = lazy(() => import("./CommentSection"));
const ShareModal = lazy(() => import("./ShareModal"));

function PostCard({ post, currentUser, onPostUpdated, onPostDeleted, onFeedRefresh, highlightCommentId, isFirstPost }) {
    const { openViewer } = useImageViewer();
    const { followingMap, follow, unfollow, setFollow } = useFollow();
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState(post.content);
    const [editImage, setEditImage] = useState(post.image || "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [likesCount, setLikesCount] = useState(post.likesCount || 0);
    const [isLiked, setIsLiked] = useState(!!post.isLiked);
    const [likeLoading, setLikeLoading] = useState(false);
    const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
    const [repostsCount, setRepostsCount] = useState(post.repostsCount || 0);
    const [isReposted, setIsReposted] = useState(!!post.isReposted);
    const [repostLoading, setRepostLoading] = useState(false);
    const [isBookmarked, setIsBookmarked] = useState(!!post.isBookmarked);
    const [bookmarkLoading, setBookmarkLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const menuRef = useRef(null);

    const isOwner = currentUser && currentUser.id === post.userId;
    const isFollowing = !!followingMap[post.userId];

    useEffect(() => {
        if (post.isFollowing !== undefined) {
            setFollow(post.userId, post.isFollowing);
        }
    }, [post.userId, post.isFollowing, setFollow]);

    useEffect(() => {
        setCommentsCount(post.commentsCount || 0);
    }, [post.commentsCount]);

    useEffect(() => {
        if (highlightCommentId) {
            setShowComments(true);
        }
    }, [highlightCommentId]);

    useEffect(() => {
        if (!menuOpen) return;
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [menuOpen]);

    const MAX_CHARS = 500;

    async function handleDelete() {
        if (!window.confirm("Are you sure you want to delete this post?")) return;
        setMenuOpen(false);
        setLoading(true);
        try {
            await postsApi.delete(post.id);
            if (onPostDeleted) onPostDeleted(post.id);
        } catch (err) {
            setError(err.message || "Failed to delete post.");
            setLoading(false);
        }
    }

    async function handleUpdate(e) {
        e.preventDefault();
        if (!editContent.trim()) {
            setError("Content cannot be empty.");
            return;
        }
        setLoading(true);
        setError("");
        try {
            const body = { content: editContent.trim() };
            body.image = editImage.trim() || "";
            const res = await postsApi.update(post.id, body);
            if (onPostUpdated) onPostUpdated(res.data.post);
            setIsEditing(false);
        } catch (err) {
            setError(err.message || "Failed to update post.");
        } finally {
            setLoading(false);
        }
    }

    function handleCancel() {
        setEditContent(post.content);
        setEditImage(post.image || "");
        setIsEditing(false);
        setError("");
    }

    async function handleLike() {
        if (likeLoading || !currentUser) return;
        setLikeLoading(true);
        const wasLiked = isLiked;
        const prevCount = likesCount;
        setIsLiked(!wasLiked);
        setLikesCount(prevCount + (wasLiked ? -1 : 1));
        try {
            const res = wasLiked ? await likesApi.unlike(post.id) : await likesApi.like(post.id);
            setLikesCount(res.data.likesCount);
            setIsLiked(res.data.isLiked);
        } catch (err) {
            setIsLiked(wasLiked);
            setLikesCount(prevCount);
        } finally {
            setLikeLoading(false);
        }
    }

    async function handleFollow() {
        try {
            if (isFollowing) {
                await unfollow(post.userId, currentUser?.id);
            } else {
                await follow(post.userId, currentUser?.id);
            }
        } catch {
        }
    }

    async function handleRepost() {
        if (repostLoading || !currentUser) return;
        setRepostLoading(true);
        const wasReposted = isReposted;
        const prevCount = repostsCount;
        setIsReposted(!wasReposted);
        setRepostsCount(prevCount + (wasReposted ? -1 : 1));
        try {
            const res = wasReposted ? await repostsApi.unrepost(post.id) : await repostsApi.repost(post.id);
            setRepostsCount(res.data.repostsCount);
            setIsReposted(res.data.isReposted);
        } catch (err) {
            setIsReposted(wasReposted);
            setRepostsCount(prevCount);
        } finally {
            setRepostLoading(false);
        }
    }

    function showToast(msg) {
        setToast(msg);
        setTimeout(() => setToast(null), 2000);
    }

    async function handleBookmark() {
        if (bookmarkLoading || !currentUser) return;
        setBookmarkLoading(true);
        const wasBookmarked = isBookmarked;
        setIsBookmarked(!wasBookmarked);
        try {
            const res = wasBookmarked ? await bookmarksApi.unbookmark(post.id) : await bookmarksApi.bookmark(post.id);
            setIsBookmarked(res.data.isBookmarked);
            showToast(wasBookmarked ? "Bookmark removed." : "Post saved.");
        } catch (err) {
            setIsBookmarked(wasBookmarked);
        } finally {
            setBookmarkLoading(false);
        }
    }

    function handleShare() {
        const url = `${window.location.origin}/profile/${post.userId}`;
        const text = `Check out this post by ${post.fullName || post.username}: ${post.content}`;

        if (navigator.share) {
            navigator.share({ title: "Aetris Post", text, url }).catch(() => {});
        } else {
            setShowShareModal(true);
        }
    }

    function handleCommentAdded() {
        setCommentsCount((prev) => prev + 1);
    }

    function handleCommentDeleted() {
        setCommentsCount((prev) => Math.max(0, prev - 1));
    }

    if (isEditing) {
        return (
            <div className="post-card editing">
                <div className="post-header">
                    <Link to={`/profile/${post.userId}`} className="post-user">
                        {getImageUrl(post.profileImage) ? (
                            <img src={getImageUrl(post.profileImage)} alt="" className="post-avatar" width="44" height="44" loading="eager" decoding="async" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(post.profileImage), e.currentTarget); }} />
                        ) : (
                            <div className="post-avatar-placeholder">
                                {post.username?.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="post-user-info">
                            <span className="post-fullname">{post.fullName || post.username}</span>
                            <span className="post-username">@{post.username}</span>
                        </div>
                    </Link>
                </div>
                {error && <div className="form-error">{error}</div>}
                <form onSubmit={handleUpdate}>
                    <div className="form-group">
                        <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            maxLength={MAX_CHARS}
                            rows={3}
                            disabled={loading}
                        />
                        <div className="char-count">{editContent.length}/{MAX_CHARS}</div>
                    </div>
                    <div className="form-group">
                        <input
                            type="text"
                            placeholder="Image URL (optional)"
                            value={editImage}
                            onChange={(e) => setEditImage(e.target.value)}
                            disabled={loading}
                        />
                    </div>
                    <div className="post-actions">
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? "Saving..." : "Save"}
                        </button>
                        <button type="button" className="btn-cancel" onClick={handleCancel} disabled={loading}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    const showFollow = currentUser && !isOwner;

    return (
        <div className="post-card">
            {isReposted && (
                <div className="repost-banner">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
                    <span>Reposted by you</span>
                </div>
            )}
            <div className="post-header">
                <Link to={`/profile/${post.userId}`} className="post-user">
                    {getImageUrl(post.profileImage) ? (
                        <img src={getImageUrl(post.profileImage)} alt="" className="post-avatar" width="44" height="44" loading="eager" decoding="async" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(post.profileImage), e.currentTarget); }} />
                    ) : (
                        <div className="post-avatar-placeholder">
                            {post.username?.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div className="post-user-info">
                        <span className="post-fullname">{post.fullName || post.username}</span>
                        <span className="post-username">@{post.username}</span>
                    </div>
                </Link>
                <div className="post-header-right">
                    <span className="post-date" title={new Date(post.createdAt).toLocaleString()}>
                        {timeAgo(post.createdAt)}
                    </span>
                    {showFollow && (
                        <button
                            className={`btn-follow-header ${isFollowing ? "following" : ""}`}
                            onClick={handleFollow}
                        >
                            {isFollowing ? "Following" : "Follow"}
                        </button>
                    )}
                    <div className="post-menu-container" ref={menuRef}>
                        <button
                            className="post-menu-btn"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label="More options"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                        </button>
                        {menuOpen && (
                            <div className="post-menu-dropdown">
                                {isOwner && (
                                    <>
                                        <button className="post-menu-item" onClick={() => { setIsEditing(true); setMenuOpen(false); }}>
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                                            Edit
                                        </button>
                                        <button className="post-menu-item post-menu-item-danger" onClick={handleDelete}>
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                                            Delete
                                        </button>
                                    </>
                                )}
                                {!isOwner && (
                                    <button className="post-menu-item" onClick={() => {}}>
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4v16h16"/><polyline points="20 10 12 18 8 14"/></svg>
                                        Report
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="post-body">
                <p className="post-content">{post.content}</p>
                {post.image && (
                    <div className="post-image-wrapper">
                        <img
                            src={getImageUrl(post.image)}
                            alt="Post image"
                            className="post-image"
                            loading={isFirstPost ? "eager" : "lazy"}
                            fetchPriority={isFirstPost ? "high" : "auto"}
                            decoding="async"
                            width="1200"
                            height="600"
                        />
                    </div>
                )}
            </div>

            <div className="post-actions-bar">
                <button
                    className={`post-action-btn ${isLiked ? "action-liked" : ""}`}
                    onClick={currentUser ? handleLike : undefined}
                    disabled={likeLoading || !currentUser}
                    title={currentUser ? (isLiked ? "Unlike" : "Like") : "Log in to like"}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                    <span>{likesCount}</span>
                </button>
                <button
                    className="post-action-btn"
                    onClick={() => setShowComments(!showComments)}
                    title="Comment"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    <span>{commentsCount}</span>
                </button>
                <button
                    className={`post-action-btn ${isReposted ? "action-reposted" : ""}`}
                    onClick={currentUser ? handleRepost : undefined}
                    disabled={repostLoading || !currentUser}
                    title={currentUser ? (isReposted ? "Undo repost" : "Repost") : "Log in to repost"}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={isReposted ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
                    <span>{repostsCount}</span>
                </button>
                <button
                    className={`post-action-btn ${isBookmarked ? "action-bookmarked" : ""}`}
                    onClick={currentUser ? handleBookmark : undefined}
                    disabled={bookmarkLoading || !currentUser}
                    title={currentUser ? (isBookmarked ? "Remove bookmark" : "Bookmark") : "Log in to bookmark"}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={isBookmarked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                </button>
                <button className="post-action-btn" onClick={handleShare} title="Share">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
                </button>
            </div>

            {showComments && (
                <Suspense fallback={null}>
                    <div className="post-comments-section">
                        <CommentSection
                            postId={post.id}
                            currentUser={currentUser}
                            postOwnerId={post.userId}
                            onCommentAdded={handleCommentAdded}
                            onCommentDeleted={handleCommentDeleted}
                            highlightCommentId={highlightCommentId}
                        />
                    </div>
                </Suspense>
            )}

            {error && <div className="form-error">{error}</div>}

            {toast && <div className="post-toast">{toast}</div>}

            {showShareModal && (
                <Suspense fallback={null}>
                    <ShareModal
                        post={post}
                        onClose={() => setShowShareModal(false)}
                    />
                </Suspense>
            )}
        </div>
    );
}

export default memo(PostCard);

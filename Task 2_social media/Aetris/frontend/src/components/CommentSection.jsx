import { useState, useEffect, useCallback, useRef } from "react";
import { commentsApi, commentLikesApi } from "../api";
import { Link } from "react-router-dom";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";
import { timeAgo } from "../utils/dateUtils";

function CommentForm({ postId, onCommentAdded }) {
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        if (!content.trim()) return;
        setLoading(true);
        setError("");
        try {
            await commentsApi.create({ postId, content: content.trim() });
            setContent("");
            if (onCommentAdded) onCommentAdded();
        } catch (err) {
            setError(err.message || "Failed to add comment.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <form className="comment-form" onSubmit={handleSubmit}>
            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="comment-form-row">
                <input
                    type="text"
                    placeholder="Write a comment..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={loading}
                    maxLength={500}
                />
                <button type="submit" className="btn-comment-submit" disabled={loading || !content.trim()}>
                    {loading ? "Posting..." : "Post"}
                </button>
            </div>
        </form>
    );
}

function ReplyForm({ postId, parentCommentId, onCancel, onReplyAdded }) {
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const inputRef = useRef(null);

    useEffect(() => {
        if (inputRef.current) inputRef.current.focus();
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        if (!content.trim()) return;
        setLoading(true);
        setError("");
        try {
            await commentsApi.create({ postId, content: content.trim(), parentCommentId });
            setContent("");
            if (onReplyAdded) onReplyAdded();
        } catch (err) {
            setError(err.message || "Failed to add reply.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <form className="reply-form" onSubmit={handleSubmit}>
            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="reply-form-row">
                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Write a reply..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={loading}
                    maxLength={500}
                />
                <button type="submit" className="btn-comment-submit" disabled={loading || !content.trim()}>
                    {loading ? "Replying..." : "Reply"}
                </button>
                <button type="button" className="btn-comment-cancel" onClick={onCancel} disabled={loading}>
                    Cancel
                </button>
            </div>
        </form>
    );
}

function CommentItem({ comment, currentUser, postId, onCommentUpdated, onCommentDeleted, onReplyAdded, showReplyButton, postOwnerId, highlightCommentId }) {
    const { openViewer } = useImageViewer();
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState(comment.content);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isReplying, setIsReplying] = useState(false);
    const [showReplies, setShowReplies] = useState(false);
    const [isLiked, setIsLiked] = useState(!!comment.isLiked);
    const [likesCount, setLikesCount] = useState(comment.likesCount || 0);
    const [likeLoading, setLikeLoading] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const isOwner = currentUser && currentUser.id === comment.userId;
    const isPostOwner = currentUser && !!postOwnerId && currentUser.id === postOwnerId;
    const replies = comment.replies || [];
    const hasReplies = replies.length > 0;

    useEffect(() => {
        if (highlightCommentId && replies.some(r => r.id === highlightCommentId)) {
            setShowReplies(true);
        }
    }, [highlightCommentId, replies]);

    useEffect(() => {
        setIsLiked(!!comment.isLiked);
        setLikesCount(comment.likesCount || 0);
    }, [comment.isLiked, comment.likesCount]);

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

    async function handleDelete() {
        if (!window.confirm("Are you sure you want to delete this comment?")) return;
        setLoading(true);
        try {
            await commentsApi.delete(comment.id);
            if (onCommentDeleted) onCommentDeleted(comment.id);
        } catch (err) {
            setError(err.message || "Failed to delete comment.");
            setLoading(false);
        }
    }

    async function handleUpdate(e) {
        e.preventDefault();
        if (!editContent.trim()) {
            setError("Comment cannot be empty.");
            return;
        }
        setLoading(true);
        setError("");
        try {
            await commentsApi.update(comment.id, { content: editContent.trim() });
            if (onCommentUpdated) onCommentUpdated();
            setIsEditing(false);
        } catch (err) {
            setError(err.message || "Failed to update comment.");
        } finally {
            setLoading(false);
        }
    }

    function handleCancel() {
        setEditContent(comment.content);
        setIsEditing(false);
        setError("");
    }

    function handleReplyAdded() {
        setIsReplying(false);
        setShowReplies(true);
        if (onReplyAdded) onReplyAdded();
    }

    async function handleLike() {
        if (likeLoading || !currentUser) return;
        setLikeLoading(true);
        const wasLiked = isLiked;
        const prevCount = likesCount;
        setIsLiked(!wasLiked);
        setLikesCount(prevCount + (wasLiked ? -1 : 1));
        try {
            const res = wasLiked ? await commentLikesApi.unlike(comment.id) : await commentLikesApi.like(comment.id);
            setLikesCount(res.data.likesCount);
            setIsLiked(res.data.isLiked);
        } catch (err) {
            setIsLiked(wasLiked);
            setLikesCount(prevCount);
        } finally {
            setLikeLoading(false);
        }
    }

    async function handlePin() {
        setMenuOpen(false);
        try {
            if (comment.isPinned) {
                await commentsApi.unpin(comment.id);
            } else {
                await commentsApi.pin(comment.id);
            }
            if (onCommentUpdated) onCommentUpdated();
        } catch (err) {
            setError(err.message || "Failed to pin/unpin comment.");
        }
    }

    if (isEditing) {
        return (
            <div className="comment-item editing" id={`comment-${comment.id}`}>
                <div className="comment-header">
                    <Link to={`/profile/${comment.userId}`} className="comment-user-link">
                        {getImageUrl(comment.profileImage) ? (
                            <img src={getImageUrl(comment.profileImage)} alt="" className="comment-avatar" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(comment.profileImage), e.currentTarget); }} />
                        ) : (
                            <div className="comment-avatar-placeholder">
                                {comment.username?.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="comment-meta">
                            <span className="comment-author">{comment.fullName}</span>
                            <span className="comment-username">@{comment.username}</span>
                        </div>
                    </Link>
                </div>
                {comment.isPinned ? <div className="comment-pin-badge">📌 Pinned by Author</div> : null}
                {error && <div className="form-error" role="alert">{error}</div>}
                <form onSubmit={handleUpdate}>
                    <div className="comment-edit-row">
                        <input
                            type="text"
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            maxLength={500}
                            disabled={loading}
                        />
                        <button type="submit" className="btn-comment-submit" disabled={loading || !editContent.trim()}>
                            {loading ? "Saving..." : "Save"}
                        </button>
                        <button type="button" className="btn-comment-cancel" onClick={handleCancel} disabled={loading}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    return (
        <div className="comment-item" id={`comment-${comment.id}`}>
            <div className="comment-header">
                <Link to={`/profile/${comment.userId}`} className="comment-user-link">
                {getImageUrl(comment.profileImage) ? (
                    <img src={getImageUrl(comment.profileImage)} alt="" className="comment-avatar" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(comment.profileImage), e.currentTarget); }} />
                ) : (
                    <div className="comment-avatar-placeholder">
                        {comment.username?.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div className="comment-meta">
                        <span className="comment-author">{comment.fullName}</span>
                        <span className="comment-username">@{comment.username}</span>
                    </div>
                </Link>
                <div className="comment-header-right">
                    <span className="comment-date">{timeAgo(comment.createdAt)}</span>
                    {isPostOwner && (
                        <div className="comment-menu-container" ref={menuRef}>
                            <button className="comment-menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="More options">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                            </button>
                            {menuOpen && (
                                <div className="comment-menu-dropdown">
                                    <button className="comment-menu-item" onClick={handlePin}>
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="17" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>
                                        {comment.isPinned ? "Unpin Comment" : "Pin Comment"}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            <p className="comment-content">{comment.content}</p>
            {comment.isPinned ? <div className="comment-pin-badge">📌 Pinned by Author</div> : null}
            {currentUser && (
                <div className="comment-like-action">
                    <button
                        className={`comment-like-btn ${isLiked ? "liked" : ""}`}
                        onClick={handleLike}
                        disabled={likeLoading}
                        title={isLiked ? "Unlike" : "Like"}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                        <span>{likesCount}</span>
                    </button>
                </div>
            )}
            {isOwner && (
                <div className="comment-owner-actions">
                    <button className="btn-edit" onClick={() => setIsEditing(true)} disabled={loading}>
                        Edit
                    </button>
                    <button className="btn-delete" onClick={handleDelete} disabled={loading}>
                        {loading ? "Deleting..." : "Delete"}
                    </button>
                </div>
            )}
            {showReplyButton !== false && currentUser && (
                <div className="comment-reply-action">
                    <button className="btn-reply" onClick={() => setIsReplying(!isReplying)}>
                        Reply
                    </button>
                </div>
            )}
            {isReplying && (
                <ReplyForm
                    postId={postId}
                    parentCommentId={comment.id}
                    onCancel={() => setIsReplying(false)}
                    onReplyAdded={handleReplyAdded}
                />
            )}
            {hasReplies && (
                <>
                    <button
                        className="btn-view-replies"
                        onClick={() => setShowReplies(!showReplies)}
                    >
                        {showReplies
                            ? "Hide Replies"
                            : `View Replies (${replies.length})`
                        }
                    </button>
                    <div className={`replies-container${showReplies ? " open" : ""}`}>
                        {replies.map((reply) => (
                            <CommentItem
                                key={reply.id}
                                comment={reply}
                                currentUser={currentUser}
                                postId={postId}
                                postOwnerId={postOwnerId}
                                onCommentUpdated={onCommentUpdated}
                                onCommentDeleted={onCommentDeleted}
                                onReplyAdded={onReplyAdded}
                                showReplyButton={false}
                                highlightCommentId={highlightCommentId}
                            />
                        ))}
                    </div>
                </>
            )}
            {error && <div className="form-error" role="alert">{error}</div>}
        </div>
    );
}

export default function CommentSection({ postId, currentUser, onCommentAdded, onCommentDeleted, postOwnerId, highlightCommentId }) {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchComments = useCallback(async () => {
        setError("");
        try {
            const res = await commentsApi.getByPost(postId);
            setComments(res.data.comments);
        } catch (err) {
            setError(err.message || "Failed to load comments.");
        } finally {
            setLoading(false);
        }
    }, [postId]);

    useEffect(() => {
        setLoading(true);
        fetchComments();
    }, [fetchComments]);

    useEffect(() => {
        if (!highlightCommentId || !comments.length) return;
        const timer = setTimeout(() => {
            const el = document.getElementById(`comment-${highlightCommentId}`);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "center" });
                el.classList.add("comment-highlight");
                setTimeout(() => {
                    el.classList.remove("comment-highlight");
                }, 2500);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [highlightCommentId, comments]);

    const totalCount = comments.reduce((sum, c) => sum + 1 + (c.replies?.length || 0), 0);

    function handleCommentDeleted(commentId) {
        setComments((prev) => {
            const filtered = prev.filter((c) => c.id !== commentId);
            return filtered.map((c) => ({
                ...c,
                replies: c.replies ? c.replies.filter((r) => r.id !== commentId) : []
            }));
        });
        if (onCommentDeleted) onCommentDeleted(commentId);
    }

    function handleCommentAdded() {
        fetchComments();
        if (onCommentAdded) onCommentAdded();
    }

    function handleReplyAdded() {
        fetchComments();
        if (onCommentAdded) onCommentAdded();
    }

    return (
        <div className="comment-section">
            <div className="comment-section-header">
                <span className="comment-count">{totalCount} {totalCount === 1 ? "Comment" : "Comments"}</span>
            </div>

            {currentUser && (
                <CommentForm postId={postId} onCommentAdded={handleCommentAdded} />
            )}

            {loading ? (
                <div className="comments-loading">
                    <div className="spinner-xs" />
                </div>
            ) : error ? (
                <div className="form-error" role="alert">{error}</div>
            ) : comments.length === 0 ? (
                <p className="empty-state-sm">No comments yet. Be the first!</p>
            ) : (
                <div className="comments-list">
                    {comments.map((comment) => (
                        <CommentItem
                            key={comment.id}
                            comment={comment}
                            currentUser={currentUser}
                            postId={postId}
                            postOwnerId={postOwnerId}
                            onCommentUpdated={fetchComments}
                            onCommentDeleted={handleCommentDeleted}
                            onReplyAdded={handleReplyAdded}
                            highlightCommentId={highlightCommentId}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

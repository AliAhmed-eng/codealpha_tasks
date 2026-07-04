import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import { notificationsApi } from "../api";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";
import { formatNotifTime } from "../utils/dateUtils";

export default function NotificationsPage() {
    const navigate = useNavigate();
    const { socket } = useSocket();
    const { openViewer } = useImageViewer();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);

    const fetchNotifs = useCallback(async (pageNum = 1) => {
        setLoading(true);
        try {
            const res = await notificationsApi.getAll({ page: pageNum, limit: 20 });
            if (pageNum === 1) {
                setNotifications(res.data.notifications);
            } else {
                setNotifications((prev) => [...prev, ...res.data.notifications]);
            }
            setHasMore(pageNum < res.data.totalPages);
        } catch {
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifs(1);
    }, [fetchNotifs]);

    useEffect(() => {
        if (!socket) return;
        function handleNew() {
            fetchNotifs(1);
        }
        socket.on("notification:new", handleNew);
        return () => socket.off("notification:new", handleNew);
    }, [socket, fetchNotifs]);

    async function handleNotifClick(notif) {
        if (!notif.isRead) {
            try {
                await notificationsApi.markAsRead(notif.id);
                setNotifications((prev) =>
                    prev.map((n) => (n.id === notif.id ? { ...n, isRead: 1 } : n))
                );
            } catch {}
        }
        if (notif.type === "follow") {
            navigate(`/profile/${notif.senderId}`);
        } else if (notif.type === "message") {
            navigate(`/messages?chat=${notif.relatedId}`);
        } else if (notif.type === "repost") {
            navigate(`/profile/${notif.senderId}`);
        } else if (notif.type === "comment_like") {
            navigate("/feed", { state: { scrollToPost: notif.relatedId, highlightCommentId: notif.commentId } });
        }
    }

    async function handleMarkAllRead() {
        try {
            await notificationsApi.markAsRead("all");
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: 1 })));
        } catch {}
    }

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
        <div className="notifications-page">
            <div className="notifications-header">
                <h2>Notifications</h2>
                {unreadCount > 0 && (
                    <button className="btn-mark-read" onClick={handleMarkAllRead}>
                        Mark all as read
                    </button>
                )}
            </div>

            <div className="notifications-list">
                {loading && notifications.length === 0 ? (
                    <div className="loading-screen">
                        <div className="spinner" />
                        <span>Loading notifications...</span>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="empty-state-card">
                        <div className="empty-state-icon">
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                        </div>
                        <h3>No notifications yet</h3>
                        <p>When someone follows you or sends you a message, you will see it here.</p>
                    </div>
                ) : (
                    <>
                        {notifications.map((n) => (
                            <button
                                key={n.id}
                                className={`notif-card ${!n.isRead ? "notif-unread" : ""}`}
                                onClick={() => handleNotifClick(n)}
                            >
                                <div className="notif-card-avatar">
                                    {getImageUrl(n.senderProfileImage) ? (
                                        <img src={getImageUrl(n.senderProfileImage)} alt="" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(n.senderProfileImage), e.currentTarget); }} />
                                    ) : (
                                        <div className="notif-card-avatar-placeholder">
                                            {n.senderFullName?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <div className="notif-card-content">
                                    <p className="notif-card-text">{n.message}</p>
                                    <span className="notif-card-time">{formatNotifTime(n.createdAt)}</span>
                                </div>
                                {!n.isRead && <span className="notif-card-dot" />}
                            </button>
                        ))}
                        {hasMore && (
                            <button
                                className="btn-load-more"
                                onClick={() => {
                                    const next = page + 1;
                                    setPage(next);
                                    fetchNotifs(next);
                                }}
                                disabled={loading}
                            >
                                {loading ? "Loading..." : "Load more"}
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

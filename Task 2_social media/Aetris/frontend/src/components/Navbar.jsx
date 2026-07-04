import { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { usersApi, postsApi, notificationsApi, messagesApi } from "../api";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";
import { formatNotifTime, timeAgo } from "../utils/dateUtils";
import UserCard from "./UserCard";
import PwaInstallButton from "./PwaInstallButton";

function highlightText(text, query) {
    if (!query.trim()) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = text.split(new RegExp(`(${escaped})`, "gi"));
    return parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase()
            ? <mark key={i}>{part}</mark>
            : part
    );
}

export default function Navbar() {
    const { user, logout } = useAuth();
    const { socket } = useSocket();
    const { openViewer } = useImageViewer();
    const navigate = useNavigate();
    const location = useLocation();
    const searchRef = useRef(null);
    const notifRef = useRef(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [searchTab, setSearchTab] = useState("users");
    const [searchResults, setSearchResults] = useState([]);
    const [postResults, setPostResults] = useState([]);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searching, setSearching] = useState(false);
    const [avatarKey, setAvatarKey] = useState(0);

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const [notifCount, setNotifCount] = useState(0);
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [msgBadge, setMsgBadge] = useState(0);

    const fetchNotifCount = useCallback(async () => {
        try {
            const res = await notificationsApi.getUnreadCount();
            setNotifCount(res.data.unreadCount);
        } catch {}
    }, []);

    const fetchMsgBadge = useCallback(async () => {
        try {
            const res = await messagesApi.getUnreadCount();
            setMsgBadge(res.data.count);
        } catch {}
    }, []);

    useEffect(() => {
        setAvatarKey((k) => k + 1);
    }, [user?.profileImage]);

    useEffect(() => {
        if (!user) return;
        fetchNotifCount();
        fetchMsgBadge();
    }, [user, fetchNotifCount, fetchMsgBadge]);

    useEffect(() => {
        if (!socket) return;
        function handleNewNotif() {
            fetchNotifCount();
            if (notifOpen) fetchNotifications();
        }
        function handleConvUpdate() {
            fetchMsgBadge();
        }
        socket.on("notification:new", handleNewNotif);
        socket.on("conversation:update", handleConvUpdate);
        socket.on("messages:seen", fetchMsgBadge);
        return () => {
            socket.off("notification:new", handleNewNotif);
            socket.off("conversation:update", handleConvUpdate);
            socket.off("messages:seen", fetchMsgBadge);
        };
    }, [socket, fetchNotifCount, fetchMsgBadge, notifOpen]);

    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            setPostResults([]);
            setSearchOpen(false);
            return;
        }
        setSearching(true);
        const timer = setTimeout(async () => {
            try {
                if (searchTab === "users") {
                    const res = await usersApi.search(searchQuery.trim());
                    setSearchResults(res.data.users);
                    setPostResults([]);
                } else {
                    const res = await postsApi.search(searchQuery.trim());
                    setPostResults(res.data.posts);
                    setSearchResults([]);
                }
                setSearchOpen(true);
            } catch {
                setSearchResults([]);
                setPostResults([]);
            } finally {
                setSearching(false);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, searchTab]);

    useEffect(() => {
        function handleClickOutside(e) {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setSearchOpen(false);
            }
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setNotifOpen(false);
            }
        }
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                setSearchOpen(false);
                setNotifOpen(false);
                setMobileMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileMenuOpen]);

    async function fetchNotifications() {
        try {
            const res = await notificationsApi.getAll({ limit: 10 });
            setNotifications(res.data.notifications);
        } catch {}
    }

    async function handleNotifToggle() {
        const next = !notifOpen;
        setNotifOpen(next);
        if (next) {
            await fetchNotifications();
        }
    }

    async function handleNotifClick(notif) {
        if (!notif.isRead) {
            try {
                await notificationsApi.markAsRead(notif.id);
                setNotifCount((prev) => Math.max(0, prev - 1));
            } catch {}
        }
        setNotifOpen(false);
        if (notif.type === "follow") {
            navigate(`/profile/${notif.senderId}`);
        } else if (notif.type === "message") {
            navigate(`/messages?chat=${notif.relatedId}`);
        } else if (notif.type === "comment_like") {
            navigate("/feed", { state: { scrollToPost: notif.relatedId, highlightCommentId: notif.commentId } });
        }
    }

    function handleLogout() {
        setMobileMenuOpen(false);
        logout();
        navigate("/login", { replace: true });
    }

    function handleSearchClose() {
        setSearchOpen(false);
        setSearchQuery("");
        setSearchResults([]);
        setPostResults([]);
    }

    function handleTabChange(tab) {
        setSearchTab(tab);
        setSearchResults([]);
        setPostResults([]);
    }

    function handlePostClick(postId) {
        handleSearchClose();
        navigate("/feed", { state: { scrollToPost: postId } });
    }

    return (
        <>
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/feed" className="navbar-brand">Aetris</Link>

                <button
                    className={`mobile-menu-btn ${mobileMenuOpen ? "open" : ""}`}
                    onClick={() => setMobileMenuOpen(prev => !prev)}
                    aria-label="Toggle navigation menu"
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <div className="navbar-search" ref={searchRef}>
                    <input
                        type="text"
                        className="search-input"
                        placeholder={searchTab === "users" ? "Search users..." : "Search posts..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchOpen && searchQuery.trim() && (
                        <div className="search-dropdown">
                            <div className="search-tabs">
                                <button
                                    className={`search-tab${searchTab === "users" ? " active" : ""}`}
                                    onClick={() => handleTabChange("users")}
                                >
                                    Users
                                </button>
                                <button
                                    className={`search-tab${searchTab === "posts" ? " active" : ""}`}
                                    onClick={() => handleTabChange("posts")}
                                >
                                    Posts
                                </button>
                            </div>
                            <div className="search-dropdown-body">
                                {searching ? (
                                    <div className="search-loading">
                                        <div className="spinner-xs" />
                                    </div>
                                ) : searchTab === "users" ? (
                                    searchResults.length > 0 ? (
                                        searchResults.map((u) => (
                                            <UserCard key={u.id} user={u} onClose={handleSearchClose} />
                                        ))
                                    ) : (
                                        <div className="search-empty">No users found</div>
                                    )
                                ) : (
                                    postResults.length > 0 ? (
                                        postResults.map((post) => (
                                            <button
                                                key={post.id}
                                                className="search-post-item"
                                                onClick={() => handlePostClick(post.id)}
                                            >
                                                <div className="search-post-header">
                                                    <div className="search-post-avatar">
                                                        {getImageUrl(post.profileImage) ? (
                                                            <img src={getImageUrl(post.profileImage)} alt="" />
                                                        ) : (
                                                            <div className="search-post-avatar-placeholder">
                                                                {post.fullName?.charAt(0)?.toUpperCase()}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="search-post-user">
                                                        <span className="search-post-name">{post.fullName}</span>
                                                        <span className="search-post-username">@{post.username}</span>
                                                    </div>
                                                    <span className="search-post-time">{timeAgo(post.createdAt)}</span>
                                                </div>
                                                <p className="search-post-text">
                                                    {highlightText(post.content, searchQuery)}
                                                </p>
                                                {post.image && (
                                                    <div className="search-post-thumb">
                                                        <img src={getImageUrl(post.image)} alt="" />
                                                    </div>
                                                )}
                                            </button>
                                        ))
                                    ) : (
                                        <div className="search-empty">No posts found</div>
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="navbar-links">
                    <Link
                        to="/feed"
                        className={`nav-link ${location.pathname === "/feed" ? "active" : ""}`}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 19.5Z"/><path d="M9 10h6"/><path d="M9 14h6"/><path d="M9 6h6"/></svg>
                        Feed
                    </Link>
                    <Link
                        to="/dashboard"
                        className={`nav-link ${location.pathname === "/dashboard" ? "active" : ""}`}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                        Dashboard
                    </Link>
                    <Link
                        to="/bookmarks"
                        className={`nav-link ${location.pathname === "/bookmarks" ? "active" : ""}`}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                        Bookmarks
                    </Link>
                    <Link
                        to="/messages"
                        className={`nav-link ${location.pathname === "/messages" ? "active" : ""}`}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                        Messages
                        {msgBadge > 0 && <span className="nav-badge">{msgBadge}</span>}
                    </Link>
                    <div className="nav-notif-wrapper" ref={notifRef}>
                        <button
                            className={`nav-link nav-notif-btn ${notifOpen ? "active" : ""}`}
                            onClick={handleNotifToggle}
                            aria-label="Notifications"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                            {notifCount > 0 && <span className="nav-badge">{notifCount}</span>}
                        </button>

                        {notifOpen && (
                            <div className="notif-dropdown">
                                <div className="notif-dropdown-header">
                                    <span>Notifications</span>
                                    <Link to="/notifications" className="notif-view-all" onClick={() => setNotifOpen(false)}>View all</Link>
                                </div>
                                <div className="notif-dropdown-body">
                                    {notifications.length === 0 ? (
                                        <div className="notif-empty">No notifications yet</div>
                                    ) : (
                                        notifications.map((n) => (
                                            <button
                                                key={n.id}
                                                className={`notif-item ${!n.isRead ? "notif-unread" : ""}`}
                                                onClick={() => handleNotifClick(n)}
                                            >
                                                <div className="notif-item-avatar">
                                                    {getImageUrl(n.senderProfileImage) ? (
                                                        <img src={getImageUrl(n.senderProfileImage)} alt="" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(n.senderProfileImage), e.currentTarget); }} />
                                                    ) : (
                                                        <div className="notif-item-avatar-placeholder">
                                                            {n.senderFullName?.charAt(0)?.toUpperCase()}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="notif-item-content">
                                                    <p className="notif-item-text">{n.message}</p>
                                                    <span className="notif-item-time">{formatNotifTime(n.createdAt)}</span>
                                                </div>
                                            </button>
                                        ))
                                    )}
                                    <PwaInstallButton className="nav-link" />
                                </div>
                            </div>
                        )}
                    </div>
                    <Link
                        to={`/profile/${user?.id}`}
                        className={`nav-link nav-profile ${location.pathname === `/profile/${user?.id}` ? "active" : ""}`}
                    >
                        <div className="nav-avatar-wrapper">
                            {getImageUrl(user?.profileImage) ? (
                                <img key={avatarKey} src={getImageUrl(user.profileImage)} alt="" className="nav-avatar" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(user.profileImage), e.currentTarget); }} />
                            ) : (
                                <div className="nav-avatar-placeholder">
                                    {user?.fullName?.charAt(0)?.toUpperCase()}
                                </div>
                            )}
                        </div>
                        <span className="nav-username">{user?.fullName?.split(" ")[0]}</span>
                    </Link>
                    <button className="btn-logout" onClick={handleLogout} title="Logout">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                    </button>
                </div>
            </div>

        </nav>

            {mobileMenuOpen && createPortal(
                <div className="mobile-menu-portal">
                    <div className="mobile-menu-overlay" onClick={() => setMobileMenuOpen(false)} />
                    <div className="mobile-nav-panel open">
                        <Link
                            to="/feed"
                            className={`nav-link ${location.pathname === "/feed" ? "active" : ""}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 19.5Z"/><path d="M9 10h6"/><path d="M9 14h6"/><path d="M9 6h6"/></svg>
                            Feed
                        </Link>
                        <Link
                            to="/dashboard"
                            className={`nav-link ${location.pathname === "/dashboard" ? "active" : ""}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                            Dashboard
                        </Link>
                        <Link
                            to="/bookmarks"
                            className={`nav-link ${location.pathname === "/bookmarks" ? "active" : ""}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                            Bookmarks
                        </Link>
                        <Link
                            to="/messages"
                            className={`nav-link ${location.pathname === "/messages" ? "active" : ""}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                            Messages
                            {msgBadge > 0 && <span className="mobile-nav-badge">{msgBadge}</span>}
                        </Link>
                        <Link
                            to="/notifications"
                            className={`nav-link ${location.pathname === "/notifications" ? "active" : ""}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                            Notifications
                            {notifCount > 0 && <span className="mobile-nav-badge">{notifCount}</span>}
                        </Link>
                        <Link
                            to={`/profile/${user?.id}`}
                            className={`nav-link ${location.pathname === `/profile/${user?.id}` ? "active" : ""}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            Profile
                        </Link>
                        <PwaInstallButton className="nav-link" />
                        <button
                            className="mobile-logout-btn"
                            onClick={handleLogout}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                            Logout
                        </button>
                    </div>
                </div>,
                document.body
            )}
    </>
    );
}

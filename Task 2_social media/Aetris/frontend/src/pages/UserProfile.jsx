import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usersApi, postsApi, followsApi } from "../api";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";
import { useFollow } from "../context/FollowContext";
import { formatJoinDate } from "../utils/dateUtils";
import PostCard from "../components/PostCard";

function FollowListModal({ type, userId, currentUser, onClose }) {
    const { followingMap, follow, unfollow, setFollow } = useFollow();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toggling, setToggling] = useState({});

    const fetchUsers = useCallback(() => {
        setLoading(true);
        setError("");
        const fetcher = type === "followers" ? followsApi.getFollowers : followsApi.getFollowing;
        fetcher(userId)
            .then((res) => {
                const list = type === "followers" ? res.data.followers : res.data.following;
                setUsers(list);
                for (const u of list) {
                    setFollow(u.id, u.isFollowing);
                }
            })
            .catch((err) => {
                setError(err.message || "Failed to load list.");
            })
            .finally(() => setLoading(false));
    }, [type, userId, setFollow]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    async function handleToggleFollow(targetUser, e) {
        e.preventDefault();
        e.stopPropagation();
        if (toggling[targetUser.id]) return;

        setToggling((prev) => ({ ...prev, [targetUser.id]: true }));

        try {
            if (followingMap[targetUser.id]) {
                await unfollow(targetUser.id, currentUser?.id);
            } else {
                await follow(targetUser.id, currentUser?.id);
            }
        } catch {
        } finally {
            setToggling((prev) => ({ ...prev, [targetUser.id]: false }));
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{type === "followers" ? "Followers" : "Following"}</h3>
                    <button className="modal-close" onClick={onClose}>&times;</button>
                </div>
                <div className="modal-body">
                    {loading ? (
                        <div className="modal-loading">
                            <div className="spinner" />
                            <p>Loading...</p>
                        </div>
                    ) : error ? (
                        <div className="modal-error">
                            <p>{error}</p>
                            <button className="btn-retry" onClick={fetchUsers}>Try again</button>
                        </div>
                    ) : users.length === 0 ? (
                        <p className="empty-state">
                            {type === "followers" ? "No followers yet." : "Not following anyone yet."}
                        </p>
                    ) : (
                        <div className="follow-users-list">
                            {users.map((u) => (
                                <a key={u.id} href={`/profile/${u.id}`} className="follow-user-row" onClick={(e) => { e.preventDefault(); onClose(); window.location.href = `/profile/${u.id}`; }}>
                                    {getImageUrl(u.profileImage) ? (
                                        <img src={getImageUrl(u.profileImage)} alt={u.fullName} className="follow-user-avatar" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(u.profileImage), e.currentTarget); }} />
                                    ) : (
                                        <div className="follow-user-avatar-placeholder">
                                            {u.fullName?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                    <div className="follow-user-info">
                                        <span className="follow-user-name">{u.fullName}</span>
                                        <span className="follow-user-username">@{u.username}</span>
                                        {u.bio && <span className="follow-user-bio">{u.bio}</span>}
                                    </div>
                                    {currentUser && currentUser.id !== u.id && (
                                        <button
                                            className={`btn-follow-modal ${followingMap[u.id] ? "following" : ""}`}
                                            onClick={(e) => handleToggleFollow(u, e)}
                                            disabled={toggling[u.id]}
                                        >
                                            {toggling[u.id] ? (
                                                <span className="btn-spinner" />
                                            ) : followingMap[u.id] ? (
                                                "Following"
                                            ) : (
                                                "Follow"
                                            )}
                                        </button>
                                    )}
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function MutualFollowersModal({ userId, currentUser, onClose }) {
    const { openViewer } = useImageViewer();
    const { followingMap, follow, unfollow, setFollow } = useFollow();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toggling, setToggling] = useState({});

    const fetchMutual = useCallback(() => {
        setLoading(true);
        setError("");
        followsApi.getMutualFollowers(userId)
            .then((res) => {
                const list = res.data.mutualFollowers;
                setUsers(list);
                for (const u of list) {
                    setFollow(u.id, u.isFollowing);
                }
            })
            .catch((err) => {
                setError(err.message || "Failed to load mutual followers.");
            })
            .finally(() => setLoading(false));
    }, [userId, setFollow]);

    useEffect(() => {
        fetchMutual();
    }, [fetchMutual]);

    async function handleToggleFollow(targetUser, e) {
        e.preventDefault();
        e.stopPropagation();
        if (toggling[targetUser.id]) return;

        setToggling((prev) => ({ ...prev, [targetUser.id]: true }));

        try {
            if (followingMap[targetUser.id]) {
                await unfollow(targetUser.id, currentUser?.id);
            } else {
                await follow(targetUser.id, currentUser?.id);
            }
            fetchMutual();
        } catch {
        } finally {
            setToggling((prev) => ({ ...prev, [targetUser.id]: false }));
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Mutual Followers</h3>
                    <button className="modal-close" onClick={onClose}>&times;</button>
                </div>
                <div className="modal-body">
                    {loading ? (
                        <div className="modal-loading">
                            <div className="spinner" />
                            <p>Loading...</p>
                        </div>
                    ) : error ? (
                        <div className="modal-error">
                            <p>{error}</p>
                            <button className="btn-retry" onClick={fetchMutual}>Try again</button>
                        </div>
                    ) : users.length === 0 ? (
                        <p className="empty-state">No mutual followers yet.</p>
                    ) : (
                        <div className="follow-users-list">
                            {users.map((u) => (
                                <Link key={u.id} to={`/profile/${u.id}`} className="follow-user-row" onClick={onClose}>
                                    {getImageUrl(u.profileImage) ? (
                                        <img src={getImageUrl(u.profileImage)} alt={u.fullName} className="follow-user-avatar" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(u.profileImage), e.currentTarget); }} />
                                    ) : (
                                        <div className="follow-user-avatar-placeholder">
                                            {u.fullName?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                    <div className="follow-user-info">
                                        <span className="follow-user-name">{u.fullName}</span>
                                        <span className="follow-user-username">@{u.username}</span>
                                        {u.bio && <span className="follow-user-bio">{u.bio}</span>}
                                    </div>
                                    {currentUser && currentUser.id !== u.id && (
                                        <button
                                            className={`btn-follow-modal ${followingMap[u.id] ? "following" : ""}`}
                                            onClick={(e) => handleToggleFollow(u, e)}
                                            disabled={toggling[u.id]}
                                        >
                                            {toggling[u.id] ? (
                                                <span className="btn-spinner" />
                                            ) : followingMap[u.id] ? (
                                                "Following"
                                            ) : (
                                                "Follow"
                                            )}
                                        </button>
                                    )}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function UserProfile() {
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const { openViewer } = useImageViewer();
    const { followingMap, followersCountMap, setFollow, setCounts, follow, unfollow } = useFollow();
    const [profileUser, setProfileUser] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [modalType, setModalType] = useState(null);

    const isFollowing = !!followingMap[Number(id)];
    const followerCount = followersCountMap[Number(id)];
    const [showMutualModal, setShowMutualModal] = useState(false);
    const [mutualCount, setMutualCount] = useState(profileUser?.mutualFollowersCount || 0);

    useEffect(() => {
        setMutualCount(profileUser?.mutualFollowersCount || 0);
    }, [profileUser?.mutualFollowersCount]);

    const fetchProfile = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [userRes, postsRes] = await Promise.all([
                usersApi.getById(id),
                postsApi.getByUser(id)
            ]);
            const u = userRes.data.user;
            setProfileUser(u);
            setFollow(u.id, u.isFollowing);
            setCounts(u.id, u.followersCount, u.followingCount);
            setPosts(postsRes.data.posts);
            for (const p of postsRes.data.posts) {
                if (p.isFollowing !== undefined) setFollow(p.userId, p.isFollowing);
            }
        } catch (err) {
            setError(err.message || "Failed to load profile.");
        } finally {
            setLoading(false);
        }
    }, [id, setFollow, setCounts]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    function handlePostDeleted(postId) {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
    }

    function handlePostUpdated(updatedPost) {
        setPosts((prev) => prev.map((p) => p.id === updatedPost.id ? updatedPost : p));
    }

    const [mutualData, setMutualData] = useState(null);

    const fetchMutualData = useCallback(async () => {
        try {
            const res = await followsApi.getMutualFollowers(id);
            setMutualData(res.data);
            setMutualCount(res.data.totalCount);
        } catch {}
    }, [id]);

    async function handleFollow() {
        try {
            await follow(Number(id), currentUser?.id);
        } catch {
        }
    }

    async function handleUnfollow() {
        try {
            await unfollow(Number(id), currentUser?.id);
        } catch {
        }
    }

    if (loading) {
        return (
            <div className="user-profile-page">
                <div className="profile-skeleton">
                    <div className="skeleton-cover" />
                    <div className="skeleton-avatar" />
                    <div className="skeleton-content">
                        <div className="skeleton-line skeleton-line-lg" />
                        <div className="skeleton-line skeleton-line-md" />
                        <div className="skeleton-line skeleton-line-sm" />
                        <div className="skeleton-line skeleton-line-sm" />
                        <div className="skeleton-stats">
                            <div className="skeleton-line skeleton-stat" />
                            <div className="skeleton-line skeleton-stat" />
                            <div className="skeleton-line skeleton-stat" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) return <div className="loading-screen auth-error">{error}</div>;

    if (!profileUser) return <div className="loading-screen">User not found.</div>;

    const isOwnProfile = currentUser && currentUser.id === Number(id);
    const joinDate = formatJoinDate(profileUser.createdAt);

    return (
        <div className="user-profile-page">
            <div className="profile-card-modern">
                <div className="profile-cover">
                    {getImageUrl(profileUser.coverImage) ? (
                        <img src={getImageUrl(profileUser.coverImage)} alt="" className="profile-cover-img" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(profileUser.coverImage), e.currentTarget); }} />
                    ) : (
                        <div className="profile-cover-gradient" />
                    )}
                </div>
                <div className="profile-avatar-section">
                    <div className="profile-avatar-large">
                        {getImageUrl(profileUser.profileImage) ? (
                            <img src={getImageUrl(profileUser.profileImage)} alt={profileUser.fullName} className="profile-avatar-img" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(profileUser.profileImage), e.currentTarget); }} />
                        ) : (
                            <div className="profile-avatar-placeholder-large">
                                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            </div>
                        )}
                    </div>
                </div>
                <div className="profile-info">
                    <div className="profile-name-row">
                        <div>
                            <h2 className="profile-name">{profileUser.fullName}</h2>
                            <span className="profile-username">@{profileUser.username}</span>
                        </div>
                        {!isOwnProfile && currentUser && (
                            <div className="follow-actions">
                                {isFollowing ? (
                                    <button className="btn-unfollow-modern" onClick={handleUnfollow}>
                                        Following
                                    </button>
                                ) : (
                                    <button className="btn-follow-modern" onClick={handleFollow}>
                                        Follow
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                    {profileUser.bio && <p className="profile-bio">{profileUser.bio}</p>}
                    <div className="profile-meta">
                        {profileUser.location && (
                            <span className="profile-meta-item">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                                {profileUser.location}
                            </span>
                        )}
                        {profileUser.website && (
                            <a href={profileUser.website.startsWith("http") ? profileUser.website : `https://${profileUser.website}`} target="_blank" rel="noopener noreferrer" className="profile-meta-item profile-meta-link">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                                {profileUser.website.replace(/^https?:\/\//, "")}
                            </a>
                        )}
                        <span className="profile-meta-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                            Joined {joinDate}
                        </span>
                    </div>
                    <div className="profile-stats-modern">
                        <div className="profile-stat" onClick={() => setModalType("followers")} style={{ cursor: "pointer" }}>
                            <span className="profile-stat-value">{followerCount ?? profileUser.followersCount}</span>
                            <span className="profile-stat-label">Followers</span>
                        </div>
                        <div className="profile-stat" onClick={() => setModalType("following")} style={{ cursor: "pointer" }}>
                            <span className="profile-stat-value">{profileUser.followingCount}</span>
                            <span className="profile-stat-label">Following</span>
                        </div>
                    </div>
                    {!isOwnProfile && currentUser && mutualCount > 0 && (
                        <div className="mutual-followers-section" onClick={() => { fetchMutualData(); setShowMutualModal(true); }}>
                            <div className="mutual-followers-avatars">
                                <div className="mutual-followers-icon">👥</div>
                            </div>
                            <span className="mutual-followers-text">{mutualCount} {mutualCount === 1 ? "Mutual Follower" : "Mutual Followers"}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="posts-list">
                {posts.length === 0 ? (
                    <div className="empty-state-card">
                        <div className="empty-state-icon">📝</div>
                        <h3>No posts yet</h3>
                        <p>This user hasn't posted anything yet.</p>
                    </div>
                ) : (
                    posts.map((post) => (
                        <PostCard
                            key={post.id}
                            post={post}
                            currentUser={currentUser}
                            onPostUpdated={handlePostUpdated}
                            onPostDeleted={handlePostDeleted}
                            onFeedRefresh={fetchProfile}
                        />
                    ))
                )}
            </div>

            {modalType && (
                <FollowListModal
                    type={modalType}
                    userId={id}
                    currentUser={currentUser}
                    onClose={() => setModalType(null)}
                />
            )}
            {showMutualModal && (
                <MutualFollowersModal
                    userId={id}
                    currentUser={currentUser}
                    onClose={() => setShowMutualModal(false)}
                />
            )}
        </div>
    );
}

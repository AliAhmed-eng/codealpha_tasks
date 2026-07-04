import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useFollow } from "../context/FollowContext";
import { postsApi } from "../api";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";
import { formatJoinDate } from "../utils/dateUtils";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";
import EditProfileModal from "../components/EditProfileModal";

export default function Dashboard() {
    const { user } = useAuth();
    const { openViewer } = useImageViewer();
    const { followersCountMap, followingCountMap } = useFollow();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);
    const [avatarKey, setAvatarKey] = useState(0);
    const [coverKey, setCoverKey] = useState(0);

    useEffect(() => {
        setAvatarKey((k) => k + 1);
        setCoverKey((k) => k + 1);
    }, [user?.profileImage, user?.coverImage]);

    const fetchPosts = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const res = await postsApi.getByUser(user.id);
            setPosts(res.data.posts);
        } catch {
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    const totalPosts = posts.length;

    function handleProfileUpdated() {
        setAvatarKey((k) => k + 1);
        setCoverKey((k) => k + 1);
        fetchPosts();
    }

    const joinDate = formatJoinDate(user?.createdAt);

    return (
        <div className="dashboard">
            <div className="dashboard-layout">
                <aside className="dashboard-sidebar">
                    <div className="profile-card-modern">
                        <div className="profile-cover">
                            {getImageUrl(user?.coverImage) ? (
                                <img key={coverKey} src={getImageUrl(user.coverImage)} alt="" className="profile-cover-img" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(user.coverImage), e.currentTarget); }} />
                            ) : (
                                <div className="profile-cover-gradient" />
                            )}
                        </div>
                        <div className="profile-avatar-section">
                            <div className="profile-avatar-large">
                                {getImageUrl(user?.profileImage) ? (
                                    <img key={avatarKey} src={getImageUrl(user.profileImage)} alt={user.fullName} className="profile-avatar-img" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(user.profileImage), e.currentTarget); }} />
                                ) : (
                                    <div className="profile-avatar-placeholder-large">
                                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="profile-info">
                            <h2 className="profile-name">{user?.fullName}</h2>
                            <span className="profile-username">@{user?.username}</span>
                            {user?.bio && <p className="profile-bio">{user.bio}</p>}
                            <div className="profile-meta">
                                {user?.location && (
                                    <span className="profile-meta-item">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                                        {user.location}
                                    </span>
                                )}
                                {user?.website && (
                                    <a href={user.website.startsWith("http") ? user.website : `https://${user.website}`} target="_blank" rel="noopener noreferrer" className="profile-meta-item profile-meta-link">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                                        {user.website.replace(/^https?:\/\//, "")}
                                    </a>
                                )}
                                <span className="profile-meta-item">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                                    Joined {joinDate}
                                </span>
                            </div>
                            <div className="profile-stats-modern">
                                <div className="profile-stat">
                                    <span className="profile-stat-value">{totalPosts}</span>
                                    <span className="profile-stat-label">Posts</span>
                                </div>
                                <div className="profile-stat">
                                    <span className="profile-stat-value">{followersCountMap[user?.id] ?? user?.followersCount ?? 0}</span>
                                    <span className="profile-stat-label">Followers</span>
                                </div>
                                <div className="profile-stat">
                                    <span className="profile-stat-value">{followingCountMap[user?.id] ?? user?.followingCount ?? 0}</span>
                                    <span className="profile-stat-label">Following</span>
                                </div>
                            </div>
                            <button className="btn-edit-profile-modern" onClick={() => setShowEditModal(true)}>
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </aside>

                <main className="dashboard-main">
                    <CreatePost onPostCreated={fetchPosts} />
                    <div className="user-posts">
                        <h3>Your Posts</h3>
                        {loading ? (
                            <div className="loading-screen">
                                <div className="spinner" />
                                <span>Loading your posts...</span>
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="empty-state-card">
                                <div className="empty-state-icon">📝</div>
                                <h3>No posts yet</h3>
                                <p>Create your first post above!</p>
                            </div>
                        ) : (
                            <div className="posts-list">
                                {posts.map((post) => (
                                    <PostCard
                                        key={`${post.id}-${post.updatedAt || post.createdAt}`}
                                        post={post}
                                        currentUser={user}
                                        onPostUpdated={fetchPosts}
                                        onPostDeleted={fetchPosts}
                                        onFeedRefresh={fetchPosts}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {showEditModal && (
                <EditProfileModal
                    user={user}
                    onClose={() => setShowEditModal(false)}
                    onUpdated={handleProfileUpdated}
                />
            )}
        </div>
    );
}

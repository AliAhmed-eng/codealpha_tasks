import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFollow } from "../context/FollowContext";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";

export default function UserCard({ user, onClose }) {
    const { user: currentUser } = useAuth();
    const { followingMap, follow, unfollow, setFollow } = useFollow();
    const { openViewer } = useImageViewer();
    const navigate = useNavigate();
    const isFollowing = !!followingMap[user.id];

    useEffect(() => {
        if (user.isFollowing !== undefined) {
            setFollow(user.id, user.isFollowing);
        }
    }, [user.id, user.isFollowing, setFollow]);

    function handleClick() {
        navigate(`/profile/${user.id}`);
        if (onClose) onClose();
    }

    function handleKeyDown(e) {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick();
        }
    }

    async function handleToggleFollow(e) {
        e.stopPropagation();
        try {
            if (isFollowing) {
                await unfollow(user.id, currentUser?.id);
            } else {
                await follow(user.id, currentUser?.id);
            }
        } catch {
        }
    }

    const showFollow = currentUser && currentUser.id !== user.id;

    return (
        <div
            className="user-card"
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
        >
            {getImageUrl(user.profileImage) ? (
                <img src={getImageUrl(user.profileImage)} alt={user.fullName} className="user-card-avatar" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(user.profileImage), e.currentTarget); }} />
            ) : (
                <div className="user-card-avatar-placeholder">
                    {user.fullName?.charAt(0)?.toUpperCase()}
                </div>
            )}
            <div className="user-card-info">
                <span className="user-card-name">{user.fullName}</span>
                <span className="user-card-username">@{user.username}</span>
                <span className="user-card-followers">{user.followersCount} follower{user.followersCount !== 1 ? "s" : ""}</span>
            </div>
            {showFollow && (
                <button
                    className={`btn-follow-modal ${isFollowing ? "following" : ""}`}
                    onClick={handleToggleFollow}
                >
                    {isFollowing ? "Following" : "Follow"}
                </button>
            )}
        </div>
    );
}

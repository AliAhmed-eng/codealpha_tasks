import { useMemo, useEffect, useCallback } from "react";
import { getImageUrl } from "../utils/imageUrl";

export default function ReactionListModal({ reactions, currentUserId, onClose, onRemoveReaction }) {
    const grouped = useMemo(() => {
        if (!reactions) return [];
        const map = {};
        for (const r of reactions) {
            if (!map[r.emoji]) {
                map[r.emoji] = [];
            }
            map[r.emoji].push(r);
        }
        return Object.entries(map);
    }, [reactions]);

    const handleOverlayClick = useCallback(
        (e) => {
            if (e.target === e.currentTarget) onClose();
        },
        [onClose]
    );

    useEffect(() => {
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") onClose(); });
        return () => document.removeEventListener("keydown", (e) => { if (e.key === "Escape") onClose(); });
    }, [onClose]);

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div className="reaction-list-modal">
                <div className="reaction-list-header">
                    <h3>Reactions</h3>
                    <button type="button" className="reaction-list-close" onClick={onClose} aria-label="Close">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>
                <div className="reaction-list-body">
                    {grouped.map(([emoji, users]) => (
                        <div key={emoji} className="reaction-list-group">
                            <div className="reaction-list-group-header">
                                <span className="reaction-list-group-emoji">{emoji}</span>
                                <span className="reaction-list-group-count">{users.length}</span>
                            </div>
                            {users.map((u) => (
                                <div key={u.userId} className={`reaction-list-user ${u.userId === currentUserId ? "is-me" : ""}`}>
                                    <div className="reaction-list-user-avatar">
                                        {getImageUrl(u.profileImage) ? (
                                            <img src={getImageUrl(u.profileImage)} alt="" />
                                        ) : (
                                            <div className="msg-avatar-placeholder-sm">
                                                {u.fullName?.charAt(0)?.toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                    <div className="reaction-list-user-info">
                                        <span className="reaction-list-user-name">{u.fullName}</span>
                                        <span className="reaction-list-user-handle">@{u.username}</span>
                                    </div>
                                    {u.userId === currentUserId && <span className="reaction-list-user-badge">You</span>}
                                    {u.userId === currentUserId && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onRemoveReaction?.(u.emoji);
                                            }}
                                            aria-label="Remove reaction"
                                            title="Remove reaction"
                                            style={{
                                                marginLeft: 8,
                                                width: 28,
                                                height: 28,
                                                border: "none",
                                                borderRadius: 999,
                                                background: "var(--hover-bg)",
                                                color: "var(--text)",
                                                cursor: "pointer",
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                flexShrink: 0
                                            }}
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M3 6h18" />
                                                <path d="M8 6V4h8v2" />
                                                <path d="M6 6l1 14h10l1-14" />
                                                <path d="M10 11v6" />
                                                <path d="M14 11v6" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

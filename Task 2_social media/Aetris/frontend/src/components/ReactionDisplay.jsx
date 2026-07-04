import { useMemo } from "react";

export default function ReactionDisplay({ reactions, currentUserId, onOpenList }) {
    const grouped = useMemo(() => {
        if (!reactions || reactions.length === 0) return null;
        const map = {};
        for (const r of reactions) {
            if (!map[r.emoji]) {
                map[r.emoji] = { count: 0, users: [], reacted: false };
            }
            map[r.emoji].count++;
            map[r.emoji].users.push(r);
            if (r.userId === currentUserId) {
                map[r.emoji].reacted = true;
            }
        }
        return Object.entries(map).sort((a, b) => b[1].count - a[1].count);
    }, [reactions, currentUserId]);

    if (!grouped) return null;

    return (
        <div className="reaction-display">
            {grouped.map(([emoji, data]) => (
                <button
                    key={emoji}
                    type="button"
                    className={`reaction-display-item ${data.reacted ? "reacted" : ""}`}
                    onClick={() => onOpenList(reactions)}
                    title={`${data.users.map((u) => u.fullName).join(", ")}`}
                >
                    <span className="reaction-display-emoji">{emoji}</span>
                    <span className="reaction-display-count">{data.count}</span>
                </button>
            ))}
        </div>
    );
}

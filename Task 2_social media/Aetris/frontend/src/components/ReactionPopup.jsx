import { useRef, useEffect, useCallback } from "react";

const REACTIONS = ["❤️", "😂", "😮", "😢", "😍", "👍", "👎", "🔥", "🎉"];

export default function ReactionPopup({ onReact, onClose, anchorRect, isMine }) {
    const popupRef = useRef(null);

    const handleClick = useCallback(
        (emoji) => {
            onReact(emoji);
            onClose();
        },
        [onReact, onClose]
    );

    return (
        <div className={`reaction-popup ${isMine ? "reaction-popup-mine" : ""}`} ref={popupRef}>
            {REACTIONS.map((emoji) => (
                <button
                    key={emoji}
                    type="button"
                    className="reaction-popup-emoji"
                    onClick={() => handleClick(emoji)}
                    aria-label={emoji}
                >
                    {emoji}
                </button>
            ))}
        </div>
    );
}

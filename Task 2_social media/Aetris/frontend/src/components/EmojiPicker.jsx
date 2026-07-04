import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import emojiCategories from "../data/emojis";

export default function EmojiPicker({ onEmojiSelect }) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [activeCategory, setActiveCategory] = useState(0);
    const wrapperRef = useRef(null);
    const searchRef = useRef(null);

    const close = useCallback(() => {
        setIsOpen(false);
        setSearch("");
    }, []);

    useEffect(() => {
        function handleClickOutside(e) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                close();
            }
        }
        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            return () => document.removeEventListener("mousedown", handleClickOutside);
        }
    }, [isOpen, close]);

    useEffect(() => {
        if (isOpen && searchRef.current) {
            searchRef.current.focus();
        }
    }, [isOpen]);

    const filtered = useMemo(() => {
        if (!search.trim()) return null;
        const q = search.toLowerCase();
        return emojiCategories
            .filter((cat) => cat.name.toLowerCase().includes(q))
            .flatMap((cat) => cat.emojis);
    }, [search]);

    const handleEmojiClick = useCallback(
        (emoji) => {
            onEmojiSelect(emoji);
        },
        [onEmojiSelect]
    );

    const currentCategory = emojiCategories[activeCategory];
    const displayEmojis = filtered || currentCategory.emojis;

    return (
        <div className="emoji-picker-wrapper" ref={wrapperRef}>
            <button
                type="button"
                className="emoji-picker-trigger"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-label="Emoji picker"
                title="Emoji"
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                    <line x1="9" y1="9" x2="9.01" y2="9" />
                    <line x1="15" y1="9" x2="15.01" y2="9" />
                </svg>
            </button>

            {isOpen && (
                <div className="emoji-picker-dropdown">
                    <div className="emoji-picker-search">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
                        </svg>
                        <input
                            ref={searchRef}
                            type="text"
                            placeholder="Search emoji..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {!search.trim() && (
                        <div className="emoji-picker-categories">
                            {emojiCategories.map((cat, idx) => (
                                <button
                                    key={cat.name}
                                    type="button"
                                    className={`emoji-picker-category-btn ${idx === activeCategory ? "active" : ""}`}
                                    onClick={() => setActiveCategory(idx)}
                                    aria-label={cat.name}
                                    title={cat.name}
                                >
                                    {cat.icon}
                                </button>
                            ))}
                        </div>
                    )}

                    {!search.trim() && (
                        <div className="emoji-picker-category-label">{currentCategory.name}</div>
                    )}

                    <div className="emoji-picker-grid">
                        {displayEmojis.map((emoji, idx) => (
                            <button
                                key={`${emoji}-${idx}`}
                                type="button"
                                className="emoji-picker-emoji"
                                onClick={() => handleEmojiClick(emoji)}
                                aria-label={emoji}
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

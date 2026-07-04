import { useState, useEffect, useRef, useCallback, Fragment } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { messagesApi, usersApi } from "../api";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";
import { formatChatTime, formatMessageTime, formatLastSeen } from "../utils/dateUtils";
import VoiceRecorder from "../components/VoiceRecorder";
import AudioPlayer from "../components/AudioPlayer";
import EmojiPicker from "../components/EmojiPicker";
import ReactionPopup from "../components/ReactionPopup";
import ReactionDisplay from "../components/ReactionDisplay";
import ReactionListModal from "../components/ReactionListModal";

export default function MessagesPage() {
    const { user: currentUser } = useAuth();
    const { socket } = useSocket();
    const { openViewer } = useImageViewer();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const chatParam = searchParams.get("chat");
    const messagesEndRef = useRef(null);
    const chatBodyRef = useRef(null);
    const inputRef = useRef(null);

    const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 768);

    useEffect(() => {
        function handleResize() {
            setIsMobileView(window.innerWidth <= 768);
        }
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const [conversations, setConversations] = useState([]);
    const [activeConv, setActiveConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(true);
    const [msgLoading, setMsgLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [typingUsers, setTypingUsers] = useState({});
    const [isRecording, setIsRecording] = useState(false);
    const [messageReactions, setMessageReactions] = useState({});
    const [hoveredMsgId, setHoveredMsgId] = useState(null);
    const [reactionListMsgId, setReactionListMsgId] = useState(null);
    const longPressTimer = useRef(null);
    const typingTimerRef = useRef(null);

    const scrollToBottom = useCallback((smooth = true) => {
        setTimeout(() => {
            if (messagesEndRef.current) {
                messagesEndRef.current.scrollIntoView({ block: "end", behavior: smooth ? "smooth" : "auto" });
            }
        }, 50);
    }, []);

    const isNearBottom = useCallback(() => {
        if (!chatBodyRef.current) return true;
        const threshold = 100;
        const { scrollTop, scrollHeight, clientHeight } = chatBodyRef.current;
        return scrollHeight - scrollTop - clientHeight <= threshold;
    }, []);

    const fetchConversations = useCallback(async () => {
        try {
            const res = await messagesApi.getConversations();
            setConversations(res.data.conversations);
        } catch {}
    }, []);

    useEffect(() => {
        setLoading(true);
        Promise.all([fetchConversations()]).finally(() => setLoading(false));
    }, [fetchConversations]);

    useEffect(() => {
        if (!socket) return;
        function handleConversationUpdate() {
            fetchConversations();
        }
        function handleMessagesSeen() {
            fetchConversations();
        }
        socket.on("conversation:update", handleConversationUpdate);
        socket.on("messages:seen", handleMessagesSeen);
        return () => {
            socket.off("conversation:update", handleConversationUpdate);
            socket.off("messages:seen", handleMessagesSeen);
        };
    }, [socket, fetchConversations]);

    useEffect(() => {
        if (!socket || !activeConv) return;
        socket.emit("conversation:join", { conversationId: activeConv.id });

        function handleNewMsg(msg) {
            if (msg.conversationId === activeConv.id) {
                setMessages((prev) => {
                    if (prev.some((m) => m.id === msg.id)) return prev;
                    return [...prev, msg];
                });
                if (msg.senderId !== currentUser?.id) {
                    socket.emit("message:seen", { conversationId: activeConv.id });
                }
                if (msg.senderId === currentUser?.id || isNearBottom()) {
                    scrollToBottom();
                }
                fetchConversations();
            }
        }
        function handleSeen({ conversationId }) {
            if (conversationId === activeConv.id) {
                setMessages((prev) => prev.map((m) => m.senderId !== currentUser?.id ? { ...m, seen: 1 } : m));
            }
        }
        function handleTypingStart({ conversationId, userId }) {
            if (conversationId === activeConv.id && userId !== currentUser?.id) {
                setTypingUsers((prev) => ({ ...prev, [userId]: true }));
            }
        }
        function handleTypingStop({ conversationId, userId }) {
            if (conversationId === activeConv.id) {
                setTypingUsers((prev) => ({ ...prev, [userId]: false }));
            }
        }
        function handleReactionUpdate({ messageId, reactions }) {
            setMessageReactions((prev) => ({ ...prev, [messageId]: reactions }));
        }

        socket.on("message:new", handleNewMsg);
        socket.on("messages:seen", handleSeen);
        socket.on("typing:start", handleTypingStart);
        socket.on("typing:stop", handleTypingStop);
        socket.on("message:reaction:update", handleReactionUpdate);

        fetchMessages(activeConv.id);

        return () => {
            socket.emit("conversation:leave", { conversationId: activeConv.id });
            socket.off("message:new", handleNewMsg);
            socket.off("messages:seen", handleSeen);
            socket.off("typing:start", handleTypingStart);
            socket.off("typing:stop", handleTypingStop);
            socket.off("message:reaction:update", handleReactionUpdate);
        };
    }, [socket, activeConv?.id, currentUser?.id, scrollToBottom, isNearBottom, fetchConversations]);

    useEffect(() => {
        if (!chatParam || !conversations.length) return;
        const found = conversations.find((c) => String(c.id) === chatParam);
        if (found) {
            setActiveConv(found);
        }
    }, [chatParam, conversations]);

    async function fetchMessages(conversationId) {
        setMsgLoading(true);
        try {
            const res = await messagesApi.getMessages(conversationId, { limit: 100 });
            const fetchedMessages = res.data.messages || [];
            setMessages(fetchedMessages);

            const reactionsMap = {};
            for (const message of fetchedMessages) {
                if (message.reactions && message.reactions.length > 0) {
                    reactionsMap[message.id] = message.reactions;
                }
            }
            setMessageReactions(reactionsMap);

            scrollToBottom(true);
        } catch {
        } finally {
            setMsgLoading(false);
        }
    }

    async function handleSelectConversation(conv) {
        setActiveConv(conv);
        navigate(`/messages?chat=${conv.id}`, { replace: true });
    }

    async function handleSearch(e) {
        const q = e.target.value;
        setSearchQuery(q);
        if (!q.trim()) {
            setSearchResults([]);
            setSearching(false);
            return;
        }
        setSearching(true);
        try {
            const res = await usersApi.search(q.trim());
            setSearchResults(res.data.users.filter((u) => u.id !== currentUser?.id));
        } catch {
            setSearchResults([]);
        } finally {
            setSearching(false);
        }
    }

    async function handleStartChat(otherUser) {
        setSearchQuery("");
        setSearchResults([]);
        try {
            const res = await messagesApi.getOrCreateConversation(otherUser.id);
            const conv = {
                ...res.data.conversation,
                otherUserId: otherUser.id,
                otherFullName: otherUser.fullName,
                otherUsername: otherUser.username,
                otherProfileImage: otherUser.profileImage,
                unreadCount: 0
            };
            setConversations((prev) => {
                const filtered = prev.filter((c) => c.id !== conv.id);
                return [conv, ...filtered];
            });
            setActiveConv(conv);
            navigate(`/messages?chat=${conv.id}`, { replace: true });
        } catch {}
    }

    function handleSend(e) {
        e.preventDefault();
        if (!text.trim() || !socket || !activeConv) return;
        socket.emit("message:send", {
            conversationId: activeConv.id,
            text: text.trim()
        });
        setText("");
        if (inputRef.current) inputRef.current.style.height = "auto";
        socket.emit("typing:stop", { conversationId: activeConv.id });
    }

    function handleSendVoice(voiceUrl) {
        if (!socket || !activeConv) return;
        socket.emit("message:send", {
            conversationId: activeConv.id,
            voice: voiceUrl
        });
        socket.emit("typing:stop", { conversationId: activeConv.id });
    }

    function handleEmojiSelect(emoji) {
        const textarea = inputRef.current;
        if (!textarea) {
            setText((prev) => prev + emoji);
            return;
        }
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const newText = text.slice(0, start) + emoji + text.slice(end);
        setText(newText);
        requestAnimationFrame(() => {
            textarea.focus();
            const pos = start + emoji.length;
            textarea.selectionStart = pos;
            textarea.selectionEnd = pos;
            textarea.style.height = "auto";
            textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
        });
    }

    function handleReact(msgId, emoji) {
        if (!socket) return;
        socket.emit("message:react", { messageId: msgId, emoji });
    }

    function handleRemoveReaction(msgId, emoji) {
        if (!socket) return;
        socket.emit("message:react", { messageId: msgId, emoji });
        setReactionListMsgId(null);
    }

    function handleMsgPointerDown(msgId) {
        if (!isMobileView) return;
        longPressTimer.current = setTimeout(() => {
            setHoveredMsgId(msgId);
        }, 400);
    }

    function handleMsgPointerUp() {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    }

    function handleInputKeyDown(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend(e);
        }
    }

    function handleTextChange(e) {
        const value = e.target.value;
        setText(value);
        if (inputRef.current) {
            inputRef.current.style.height = "auto";
            inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + "px";
        }
        if (socket && activeConv) {
            if (!value.trim()) {
                socket.emit("typing:stop", { conversationId: activeConv.id });
                clearTimeout(typingTimerRef.current);
            } else {
                socket.emit("typing:start", { conversationId: activeConv.id });
                clearTimeout(typingTimerRef.current);
                typingTimerRef.current = setTimeout(() => {
                    if (socket && activeConv) {
                        socket.emit("typing:stop", { conversationId: activeConv.id });
                    }
                }, 2000);
            }
        }
    }

    const isTyping = activeConv && typingUsers[activeConv.otherUserId];

    function getDateSeparator(dateStr) {
        const today = new Date().toLocaleDateString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
        const d = new Date(dateStr).toLocaleDateString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
        if (d === today) return "Today";
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const y = yesterday.toLocaleDateString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
        if (d === y) return "Yesterday";
        return new Date(dateStr).toLocaleDateString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, day: "numeric", month: "short", year: "numeric" });
    }

    return (
        <div className={`messages-page${(isMobileView && activeConv) ? " chat-active" : ""}`}>
            <div className="messages-layout">
                <aside className="messages-sidebar">
                    <div className="messages-sidebar-header">
                        <h3>Messages</h3>
                    </div>
                    <div className="messages-search">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={handleSearch}
                        />
                    </div>

                    {searchQuery.trim() && (
                        <div className="messages-search-results">
                            {searching ? (
                                <div className="messages-search-loading">
                                    <div className="spinner-sm" />
                                </div>
                            ) : searchResults.length === 0 ? (
                                <div className="messages-search-empty">No users found</div>
                            ) : (
                                searchResults.map((u) => (
                                    <button
                                        key={u.id}
                                        className="messages-search-user"
                                        onClick={() => handleStartChat(u)}
                                    >
                                        <div className="msg-avatar">
                                            {getImageUrl(u.profileImage) ? (
                                                <img src={getImageUrl(u.profileImage)} alt="" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(u.profileImage), e.currentTarget); }} />
                                            ) : (
                                                <div className="msg-avatar-placeholder">
                                                    {u.fullName?.charAt(0)?.toUpperCase()}
                                                </div>
                                            )}
                                        </div>
                                        <div className="msg-user-info">
                                            <span className="msg-user-name">{u.fullName}</span>
                                            <span className="msg-user-handle">@{u.username}</span>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    )}

                    {!searchQuery.trim() && (
                        <div className="messages-conversations">
                            {loading ? (
                                <div className="loading-screen">
                                    <div className="spinner" />
                                </div>
                            ) : conversations.length === 0 ? (
                                <div className="empty-state-card">
                                    <div className="empty-state-icon">
                                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                                    </div>
                                    <h3>No messages yet</h3>
                                    <p>Search for someone to start chatting.</p>
                                </div>
                            ) : (
                                conversations.map((conv) => (
                                    <button
                                        key={conv.id}
                                        className={`conv-item ${activeConv?.id === conv.id ? "conv-active" : ""}`}
                                        onClick={() => handleSelectConversation(conv)}
                                    >
                                        <div className="conv-avatar-wrapper">
                                            <div className="msg-avatar">
                                                {getImageUrl(conv.otherProfileImage) ? (
                                                    <img src={getImageUrl(conv.otherProfileImage)} alt="" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(conv.otherProfileImage), e.currentTarget); }} />
                                                ) : (
                                                    <div className="msg-avatar-placeholder">
                                                        {conv.otherFullName?.charAt(0)?.toUpperCase()}
                                                    </div>

                                                )}
                                            </div>
                                            {conv.otherOnline ? <span className="online-dot" /> : null}
                                        </div>
                                        <div className="conv-info">
                                            <div className="conv-top">
                                                <span className="conv-name">{conv.otherFullName}</span>
                                                <span className="conv-time">{formatChatTime(conv.lastMessageAt)}</span>
                                            </div>
                                            <div className="conv-bottom">
                                                <span className="conv-preview">{conv.lastMessage || "No messages yet"}</span>
                                                {conv.unreadCount > 0 && (
                                                    <span className="conv-badge">{conv.unreadCount}</span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    )}
                </aside>

                <main className="messages-main">
                    {!activeConv ? (
                        <div className="messages-empty-state">
                            <div className="messages-empty-icon">
                                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                            </div>
                            <h3>Your Messages</h3>
                            <p>Select a conversation or search for someone to start chatting.</p>
                        </div>
                    ) : (
                        <div className="chat-window">
                            <div className="chat-header">
                                <button className="chat-back-btn" onClick={() => { setActiveConv(null); navigate("/messages", { replace: true }); }}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                                </button>
                                <div className="chat-header-avatar">
                                    {getImageUrl(activeConv.otherProfileImage) ? (
                                        <img src={getImageUrl(activeConv.otherProfileImage)} alt="" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(activeConv.otherProfileImage), e.currentTarget); }} />
                                    ) : (
                                        <div className="msg-avatar-placeholder">
                                            {activeConv.otherFullName?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                    {activeConv.otherOnline ? <span className="online-dot" /> : null}
                                </div>
                                <div className="chat-header-info">
                                    <span className="chat-header-name">{activeConv.otherFullName}</span>
                                    <span className="chat-header-status">
                                        {activeConv.otherOnline ? "Online" : formatLastSeen(activeConv.otherLastSeen)}
                                    </span>
                                    {isTyping && (
                                        <span className="chat-header-typing">{activeConv.otherFullName} is typing...</span>
                                    )}
                                </div>
                            </div>

                            <div className="chat-body" ref={chatBodyRef}>
                                {msgLoading ? (
                                    <div className="loading-screen">
                                        <div className="spinner" />
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="chat-empty">
                                        <p>No messages yet. Say hello!</p>
                                    </div>
                                ) : (
                                    <>
                                        {messages.map((msg, idx) => {
                                            const isMine = msg.senderId === currentUser?.id;
                                            const prev = idx > 0 ? messages[idx - 1] : null;
                                            const showSeparator = !prev || new Date(msg.createdAt).toLocaleDateString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, year: "numeric", month: "2-digit", day: "2-digit" }) !== new Date(prev.createdAt).toLocaleDateString("en-US", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
                                            const msgReactions = messageReactions[msg.id];
                                            const isHovered = hoveredMsgId === msg.id;
                                            return (
                                                <Fragment key={msg.id}>
                                                    {showSeparator && <div className="chat-date-separator"><span>{getDateSeparator(msg.createdAt)}</span></div>}
                                                    <div
                                                        className={`chat-msg ${isMine ? "chat-msg-mine" : "chat-msg-other"} ${isHovered ? "chat-msg-hovered" : ""}`}
                                                        onMouseEnter={() => setHoveredMsgId(msg.id)}
                                                        onMouseLeave={() => setHoveredMsgId(null)}
                                                        onPointerDown={() => handleMsgPointerDown(msg.id)}
                                                        onPointerUp={handleMsgPointerUp}
                                                        onPointerLeave={handleMsgPointerUp}
                                                        onContextMenu={(e) => { e.preventDefault(); setHoveredMsgId((prev) => prev === msg.id ? null : msg.id); }}
                                                    >
                                                        {isHovered && (
                                                            <div className={`reaction-popup-wrapper ${isMine ? "reaction-popup-wrapper-mine" : ""}`}>
                                                                <ReactionPopup
                                                                    onReact={(emoji) => handleReact(msg.id, emoji)}
                                                                    onClose={() => setHoveredMsgId(null)}
                                                                    anchorRect={null}
                                                                    isMine={isMine}
                                                                />
                                                            </div>
                                                        )}
                                                        <div className="chat-bubble">
                                                            {msg.voice && (
                                                                <AudioPlayer src={msg.voice} isMine={isMine} />
                                                            )}
                                                            {msg.text && <p>{msg.text}</p>}
                                                            <span className="chat-msg-time">
                                                                {formatMessageTime(msg.createdAt)}
                                                                {isMine && (
                                                                    <span className="chat-msg-status">
                                                                        {msg.seen ? (
                                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 7 17l-5-5"/><path d="m22 6-11 11"/></svg>
                                                                        ) : (
                                                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 7 17l-5-5"/></svg>
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </span>
                                                        </div>
                                                        {msgReactions && msgReactions.length > 0 && (
                                                            <ReactionDisplay
                                                                reactions={msgReactions}
                                                                currentUserId={currentUser?.id}
                                                                onOpenList={() => setReactionListMsgId(msg.id)}
                                                            />
                                                        )}
                                                    </div>
                                                </Fragment>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </>
                                )}
                            </div>

                            <form className="chat-input-bar" onSubmit={handleSend}>
                                <VoiceRecorder
                                    onSend={handleSendVoice}
                                    disabled={msgLoading}
                                    onStateChange={(s) => setIsRecording(s !== "idle")}
                                />
                                {!isRecording && (
                                    <>
                                        <EmojiPicker onEmojiSelect={handleEmojiSelect} />
                                        <textarea
                                            ref={inputRef}
                                            className="chat-input"
                                            placeholder="Type a message..."
                                            value={text}
                                            onChange={handleTextChange}
                                            onKeyDown={handleInputKeyDown}
                                            rows={1}
                                            disabled={msgLoading}
                                        />
                                        <button
                                            type="submit"
                                            className="chat-send-btn"
                                            disabled={!text.trim() || msgLoading}
                                            aria-label="Send message"
                                        >
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                                        </button>
                                    </>
                                )}
                            </form>
                        </div>
                    )}
                </main>
            </div>

            {reactionListMsgId && messageReactions[reactionListMsgId] && (
                <ReactionListModal
                    reactions={messageReactions[reactionListMsgId]}
                    currentUserId={currentUser?.id}
                    onRemoveReaction={(emoji) => handleRemoveReaction(reactionListMsgId, emoji)}
                    onClose={() => setReactionListMsgId(null)}
                />
            )}
        </div>
    );
}

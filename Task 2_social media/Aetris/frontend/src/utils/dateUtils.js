function getLocalDateStr(dateStr, timeZone) {
    return new Date(dateStr).toLocaleDateString("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
}

function isToday(dateStr, timeZone) {
    return getLocalDateStr(dateStr, timeZone) === new Date().toLocaleDateString("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
}

function isYesterday(dateStr, timeZone) {
    const d = getLocalDateStr(dateStr, timeZone);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const y = yesterday.toLocaleDateString("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
    return d === y;
}

function getDiffMins(dateStr) {
    return Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
}

function getUserTimezone() {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
        return "UTC";
    }
}

export function timeAgo(dateStr, timeZone) {
    const tz = timeZone || getUserTimezone();
    const mins = getDiffMins(dateStr);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins} minute${mins !== 1 ? "s" : ""} ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs !== 1 ? "s" : ""} ago`;
    if (isYesterday(dateStr, tz)) return "Yesterday";
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days} day${days !== 1 ? "s" : ""} ago`;
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} week${weeks !== 1 ? "s" : ""} ago`;
    return new Date(dateStr).toLocaleDateString("en-US", { timeZone: tz, month: "short", day: "numeric", year: "numeric" });
}

export function formatMessageTime(dateStr, timeZone) {
    const tz = timeZone || getUserTimezone();
    const mins = getDiffMins(dateStr);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins} min ago`;
    if (isToday(dateStr, tz)) {
        const time = new Date(dateStr).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
        return `Today ${time}`;
    }
    if (isYesterday(dateStr, tz)) {
        const time = new Date(dateStr).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
        return `Yesterday ${time}`;
    }
    return new Date(dateStr).toLocaleDateString("en-US", { timeZone: tz, day: "numeric", month: "short", year: "numeric" });
}

export function formatChatTime(dateStr, timeZone) {
    const tz = timeZone || getUserTimezone();
    const mins = getDiffMins(dateStr);
    if (mins < 1) return "Now";
    if (mins < 60) return `${mins} min`;
    if (isToday(dateStr, tz)) {
        return new Date(dateStr).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
    }
    if (isYesterday(dateStr, tz)) return "Yesterday";
    const days = Math.floor(mins / 1440);
    if (days < 7) {
        return new Date(dateStr).toLocaleDateString("en-US", { timeZone: tz, weekday: "short" });
    }
    return new Date(dateStr).toLocaleDateString("en-US", { timeZone: tz, day: "numeric", month: "short" });
}

export function formatNotifTime(dateStr, timeZone) {
    const tz = timeZone || getUserTimezone();
    const mins = getDiffMins(dateStr);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins} minute${mins !== 1 ? "s" : ""} ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs !== 1 ? "s" : ""} ago`;
    if (isYesterday(dateStr, tz)) return "Yesterday";
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days} day${days !== 1 ? "s" : ""} ago`;
    return new Date(dateStr).toLocaleDateString("en-US", { timeZone: tz, month: "short", day: "numeric", year: "numeric" });
}

export function formatLastSeen(dateStr, timeZone) {
    if (!dateStr) return "";
    const tz = timeZone || getUserTimezone();
    const mins = getDiffMins(dateStr);
    if (mins < 1) return "Online";
    if (mins < 60) return `Last seen ${mins} minute${mins !== 1 ? "s" : ""} ago`;
    const hrs = Math.floor(mins / 60);
    if (isToday(dateStr, tz)) {
        const time = new Date(dateStr).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
        return `Last seen today at ${time}`;
    }
    if (isYesterday(dateStr, tz)) return "Last seen yesterday";
    return `Last seen on ${new Date(dateStr).toLocaleDateString("en-US", { timeZone: tz, month: "short", day: "numeric" })}`;
}

export function formatJoinDate(dateStr, timeZone) {
    if (!dateStr) return "";
    const tz = timeZone || getUserTimezone();
    return `Joined ${new Date(dateStr).toLocaleDateString("en-US", { timeZone: tz, month: "long", year: "numeric" })}`;
}

import { createContext, useContext, useState, useCallback } from "react";
import { followsApi } from "../api";

const FollowContext = createContext(null);

export function FollowProvider({ children }) {
    const [followingMap, setFollowingMap] = useState({});
    const [followersCountMap, setFollowersCountMap] = useState({});
    const [followingCountMap, setFollowingCountMap] = useState({});

    const setFollow = useCallback((userId, isFollowing) => {
        if (userId === undefined || userId === null) return;
        setFollowingMap((prev) => ({ ...prev, [userId]: !!isFollowing }));
    }, []);

    const setFollowBatch = useCallback((entries) => {
        setFollowingMap((prev) => {
            const next = { ...prev };
            for (const { userId, isFollowing } of entries) {
                if (userId !== undefined && userId !== null) {
                    next[userId] = !!isFollowing;
                }
            }
            return next;
        });
    }, []);

    const setCounts = useCallback((userId, followersCount, followingCount) => {
        if (userId === undefined || userId === null) return;
        setFollowersCountMap((prev) => ({ ...prev, [userId]: followersCount }));
        if (followingCount !== undefined) {
            setFollowingCountMap((prev) => ({ ...prev, [userId]: followingCount }));
        }
    }, []);

    const follow = useCallback(async (userId, currentUserId) => {
        const was = followingMap[userId];
        setFollowingMap((prev) => ({ ...prev, [userId]: true }));
        try {
            const res = await followsApi.follow(userId);
            if (res.data?.followersCount !== undefined) {
                setFollowersCountMap((prev) => ({ ...prev, [userId]: res.data.followersCount }));
            }
            if (currentUserId && res.data?.followingCount !== undefined) {
                setFollowingCountMap((prev) => ({ ...prev, [currentUserId]: res.data.followingCount }));
            }
            return res;
        } catch (err) {
            setFollowingMap((prev) => ({ ...prev, [userId]: was ?? false }));
            throw err;
        }
    }, [followingMap]);

    const unfollow = useCallback(async (userId, currentUserId) => {
        const was = followingMap[userId];
        setFollowingMap((prev) => ({ ...prev, [userId]: false }));
        try {
            const res = await followsApi.unfollow(userId);
            if (res.data?.followersCount !== undefined) {
                setFollowersCountMap((prev) => ({ ...prev, [userId]: res.data.followersCount }));
            }
            if (currentUserId && res.data?.followingCount !== undefined) {
                setFollowingCountMap((prev) => ({ ...prev, [currentUserId]: res.data.followingCount }));
            }
            return res;
        } catch (err) {
            setFollowingMap((prev) => ({ ...prev, [userId]: was ?? false }));
            throw err;
        }
    }, [followingMap]);

    return (
        <FollowContext.Provider
            value={{
                followingMap,
                followersCountMap,
                followingCountMap,
                setFollow,
                setFollowBatch,
                setCounts,
                follow,
                unfollow,
            }}
        >
            {children}
        </FollowContext.Provider>
    );
}

export function useFollow() {
    const ctx = useContext(FollowContext);
    if (!ctx) throw new Error("useFollow must be used within a FollowProvider");
    return ctx;
}

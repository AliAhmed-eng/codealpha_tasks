import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi, usersApi } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setLoading(false);
            return;
        }

        authApi.getMe()
            .then((res) => {
                setUser(res.data.user);
            })
            .catch(() => {
                localStorage.removeItem("token");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const login = useCallback(async (credentials) => {
        const res = await authApi.login(credentials);
        localStorage.setItem("token", res.data.token);
        setUser(res.data.user);
        return res;
    }, []);

    const register = useCallback(async (data) => {
        return authApi.register(data);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem("token");
        setUser(null);
    }, []);

    const updateProfile = useCallback(async (data) => {
        const res = await usersApi.updateProfile(data);
        setUser(res.data.user);
        return res;
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

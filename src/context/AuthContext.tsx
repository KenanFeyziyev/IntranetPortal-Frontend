import { createContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getToken, removeToken, setToken } from "../utils/storage";
import type { UserRole } from "../types/auth";
import { getRoleFromToken } from "../utils/auth";

type AuthContextType = {
    token: string | null;
    isAuthenticated: boolean;
    role: UserRole | null;
    login: (token: string) => void;
    logout: () => void;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
    children: ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [token, setAuthToken] = useState<string | null>(null);
    const [role, setRole] = useState<UserRole | null>(null);

    useEffect(() => {
        const savedToken = getToken();

        if (savedToken) {
            setAuthToken(savedToken);
            setRole(getRoleFromToken(savedToken));
        }
    }, []);

    const login = (newToken: string) => {
        setToken(newToken);
        setAuthToken(newToken);
        setRole(getRoleFromToken(newToken));
    };

    const logout = () => {
        removeToken();
        setAuthToken(null);
        setRole(null);
    };

    const value = useMemo(
        () => ({
            token,
            isAuthenticated: !!token,
            role,
            login,
            logout,
        }),
        [token, role]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
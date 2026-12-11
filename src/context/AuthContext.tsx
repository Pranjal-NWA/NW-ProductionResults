import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    getCurrentUser,
    logout as logoutApi,
} from "../api/auth";

import type { AuthUser } from "../types/auth";

type AuthStatus =
    | "loading"
    | "authenticated"
    | "anonymous";

interface AuthContextValue {
    user: AuthUser | null;
    status: AuthStatus;
    isLoading: boolean;
    isAuthenticated: boolean;
    refreshUser: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext =
    createContext<AuthContextValue | undefined>(
        undefined
    );

interface AuthProviderProps {
    children: React.ReactNode;
}

export function AuthProvider({
    children,
}: AuthProviderProps) {
    const [user, setUser] =
        useState<AuthUser | null>(null);

    const [status, setStatus] =
        useState<AuthStatus>("loading");

    const refreshUser = useCallback(async () => {
        try {
            const currentUser =
                await getCurrentUser();

            setUser(currentUser);
            setStatus("authenticated");
        } catch {
            setUser(null);
            setStatus("anonymous");
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutApi();
        } finally {
            setUser(null);
            setStatus("anonymous");
        }
    }, []);

    useEffect(() => {
        let mounted = true;

        async function bootstrapSession() {
            try {
                const currentUser =
                    await getCurrentUser();

                if (!mounted) {
                    return;
                }

                setUser(currentUser);
                setStatus("authenticated");
            } catch {
                if (!mounted) {
                    return;
                }

                setUser(null);
                setStatus("anonymous");
            }
        }

        void bootstrapSession();

        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        const handleSessionExpired = () => {
            setUser(null);
            setStatus("anonymous");
        };

        window.addEventListener(
            "auth:session-expired",
            handleSessionExpired
        );

        return () => {
            window.removeEventListener(
                "auth:session-expired",
                handleSessionExpired
            );
        };
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            status,
            isLoading: status === "loading",
            isAuthenticated:
                status === "authenticated",
            refreshUser,
            logout,
        }),
        [user, status, refreshUser, logout]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
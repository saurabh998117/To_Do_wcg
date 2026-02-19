"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthService, AppUser } from "@/lib/auth-service";

type UserRole = "admin" | "employee" | "intern" | null;

interface AuthContextType {
    user: AppUser | null;
    role: UserRole;
    loading: boolean;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    role: null,
    loading: true,
    logout: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<AppUser | null>(null);
    const [role, setRole] = useState<UserRole>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = AuthService.subscribe(async (userData) => {
            if (userData) {
                setUser(userData);
                // If Role is already in user object (mock), use it. Else fetch it.
                if (userData.role) {
                    setRole(userData.role as UserRole);
                } else {
                    const r = await AuthService.getUserRole(userData.uid);
                    setRole(r as UserRole);
                }
            } else {
                setUser(null);
                setRole(null);
            }
            setLoading(false);
        });

        return () => unsubscribe && unsubscribe(); // Handle potential void return in mock? No, we typed it to return unsubscribe
    }, []);

    const logout = async () => {
        await AuthService.logout();
        router.replace("/");
    };

    return (
        <AuthContext.Provider value={{ user, role, loading, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

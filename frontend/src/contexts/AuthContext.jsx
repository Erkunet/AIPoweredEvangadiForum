/**
 * Auth Context Jsx: React interface and interaction logic.
 * Defines the module's responsibilities and public behavior.
 */
import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/auth/auth.service.js";
const AuthContext = createContext(undefined);
/**
 * Auth Provider for this module's workflow.
 */
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    useEffect(() => {
        const token = authService.getStoredToken();
        const storedUser = authService.getStoredUser();
        if (token && storedUser) {
            setUser(storedUser);
        }
        setLoading(false);
    }, []);
    /**
     * Register for this module's workflow.
     */
    const register = async (userData) => {
        setLoading(true);
        try {
            const { user } = await authService.register(userData);
            return { success: true, user };
        }
        catch (error) {
            throw error;
        }
        finally {
            setLoading(false);
        }
    };
    /**
     * Login for this module's workflow.
     */
    const login = async (credentials) => {
        setLoading(true);
        try {
            const { user } = await authService.login(credentials);
            setUser(user);
            return { success: true };
        }
        catch (error) {
            throw error;
        }
        finally {
            setLoading(false);
        }
    };
    /**
     * Logout for this module's workflow.
     */
    const logout = () => {
        authService.logout();
        setUser(null);
        navigate("/auth");
    };
    /**
     * Update User for this module's workflow.
     */
    const updateUser = (profile) => {
        localStorage.setItem("user", JSON.stringify(profile));
        setUser(profile);
    };
    const value = {
        user,
        loading,
        register,
        login,
        logout,
        updateUser,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
    };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
/**
 * Use Auth for this module's workflow.
 */
export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

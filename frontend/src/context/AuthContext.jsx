import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (stored && token) {
            try {
                setUser(JSON.parse(stored));
            } catch {
                localStorage.clear();
            }
        }
        setLoading(false);
    }, []);

    const login = useCallback(async (email, password) => {
        // Simple authentication for demo
        if (email === 'admin@rit.edu' && password === 'admin123') {
            const userData = { email, role: 'ADMIN', name: 'Admin User' };
            localStorage.setItem('token', 'demo-token');
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            return userData;
        } else {
            throw new Error('Invalid credentials');
        }
    }, []);

    const register = useCallback(async (formData) => {
        const res = await authAPI.register(formData);
        const { token, ...userData } = res.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return userData;
    }, []);

    const logout = useCallback(() => {
        localStorage.clear();
        setUser(null);
    }, []);

    const isTeacher = user?.role === 'TEACHER';
    const isStudent = user?.role === 'STUDENT';

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, isTeacher, isStudent }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};

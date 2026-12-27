import { useState } from 'react';
import AuthContext from './authContext';
import API from '../services/api';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('smartvisa_user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [loading, setLoading] = useState(false);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const response = await API.post('/auth/login', { email, password });
            const { token, user } = response.data;

            localStorage.setItem('smartvisa_token', token);
            localStorage.setItem('smartvisa_user', JSON.stringify(user));

            setUser(user);
            return response.data;
        } finally {
            setLoading(false);
        }
    };

    const register = async (fullName, email, password) => {
        setLoading(true);
        try {
            const response = await API.post('/auth/register', {
                fullName,
                email,
                password
            });

            return response.data;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('smartvisa_token');
        localStorage.removeItem('smartvisa_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
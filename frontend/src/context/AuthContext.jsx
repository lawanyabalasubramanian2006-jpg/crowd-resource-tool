import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API_BASE = '/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('alloc_token') || null);
  const [votedRequestId, setVotedRequestId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Configure global Axios headers with token
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('alloc_token', token);
      fetchCurrentUser();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('alloc_token');
      setUser(null);
      setVotedRequestId(null);
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/auth/me`);
      if (res.data && res.data.user) {
        setUser(res.data.user);
        setVotedRequestId(res.data.user.votedRequestId || null);
      }
    } catch (err) {
      console.error('Session validation failed:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (usernameOrEmail, password) => {
    const res = await axios.post(`${API_BASE}/auth/login`, { usernameOrEmail, password });
    const { token: newToken, user: userData } = res.data;
    setToken(newToken);
    setUser(userData);
    setVotedRequestId(userData.votedRequestId || null);
    return res.data;
  };

  const register = async (username, email, password) => {
    const res = await axios.post(`${API_BASE}/auth/register`, { username, email, password });
    const { token: newToken, user: userData } = res.data;
    setToken(newToken);
    setUser(userData);
    setVotedRequestId(null);
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setVotedRequestId(null);
    localStorage.removeItem('alloc_token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const recordVote = (requestId) => {
    setVotedRequestId(requestId);
    if (user) {
      setUser(prev => ({ ...prev, hasVoted: true, votedRequestId: requestId }));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        votedRequestId,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        recordVote,
        refreshAuth: fetchCurrentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

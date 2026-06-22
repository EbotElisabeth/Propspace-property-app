import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { loginUser, registerUser, fetchMe } from '../api/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // initial auth check

  // Run exactly once on mount: hydrate session from stored token
  useEffect(() => {
    let isMounted = true;

    const hydrateSession = async () => {
      const token = localStorage.getItem('propspace_token');
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }
      try {
        const { user: me } = await fetchMe();
        if (isMounted) setUser(me);
      } catch {
        localStorage.removeItem('propspace_token');
        localStorage.removeItem('propspace_user');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    hydrateSession();

    return () => {
      isMounted = false; // cleanup guard against late state updates
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { user: loggedInUser, token } = await loginUser(credentials);
    localStorage.setItem('propspace_token', token);
    localStorage.setItem('propspace_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const { user: newUser, token } = await registerUser(payload);
    localStorage.setItem('propspace_token', token);
    localStorage.setItem('propspace_user', JSON.stringify(newUser));
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('propspace_token');
    localStorage.removeItem('propspace_user');
    setUser(null);
  }, []);

  const updateUserInContext = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('propspace_user', JSON.stringify(updatedUser));
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateUserInContext, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};

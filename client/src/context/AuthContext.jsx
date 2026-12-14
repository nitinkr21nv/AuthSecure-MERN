import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import api, {
  ensureCsrfToken,
  parseApiError,
  registerSessionExpiredHandler,
  setCsrfToken,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');

  const handleSessionExpired = useCallback((message) => {
    setUser(null);
    setSession(null);
    setSessionNotice(
      message || 'Your session has expired. Please sign in again.'
    );
  }, []);

  useEffect(() => {
    registerSessionExpiredHandler(handleSessionExpired);
  }, [handleSessionExpired]);

  const checkAuth = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
      setSession(response.data.session || null);
      if (response.data.csrfToken) {
        setCsrfToken(response.data.csrfToken);
      }
    } catch (err) {
      setUser(null);
      setSession(null);
      if (err?.response?.data?.code === 'TOKEN_EXPIRED') {
        setSessionNotice('Your previous session expired. Please sign in again.');
      }
      // Best effort to initialize CSRF token for upcoming login/register
      try {
        await ensureCsrfToken();
      } catch {
        // Ignore if backend is unreachable; login/register will surface network error
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Automatically log out UI state when the JWT expiration timestamp is reached
  useEffect(() => {
    if (!user || !session?.exp) return undefined;

    const expiresAtMs = new Date(session.exp).getTime();
    const remainingMs = expiresAtMs - Date.now();

    if (remainingMs <= 0) {
      handleSessionExpired('Your session has expired. Please sign in again.');
      return undefined;
    }

    // Cap timeout for JS 32-bit timer safety (~24.8 days)
    const safeDelay = Math.min(remainingMs + 500, 2147483647);
    const timerId = window.setTimeout(() => {
      handleSessionExpired('Your session has expired. Please sign in again.');
    }, safeDelay);

    return () => window.clearTimeout(timerId);
  }, [user, session, handleSessionExpired]);

  const login = useCallback(async ({ email, password }) => {
    const response = await api.post('/auth/login', { email, password });
    setUser(response.data.user);
    setSession(response.data.session || null);
    setSessionNotice('');
    if (response.data.csrfToken) {
      setCsrfToken(response.data.csrfToken);
    }
    return response.data;
  }, []);

  const register = useCallback(async ({ name, email, password, confirmPassword }) => {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
      confirmPassword,
    });
    return response.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // Even if cookie was already expired, reset client auth state cleanly
      parseApiError(err);
    } finally {
      setUser(null);
      setSession(null);
    }
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice('');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        sessionNotice,
        clearSessionNotice,
        login,
        register,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}

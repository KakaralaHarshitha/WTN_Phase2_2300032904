import { createContext, useContext, useMemo, useState } from 'react';
import { authenticate, clearAccessToken, getAccessToken, saveAccessToken } from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
      return getAccessToken() ? savedUser : null;
    } catch {
      return null;
    }
  });
  const login = async (username, password) => {
    const response = await authenticate(username, password);
    if (!response?.accessToken || !response?.role) {
      throw new Error('The authentication service returned an invalid response.');
    }
    saveAccessToken(response.accessToken);
    const next = { role: response.role, name: username, studentId: response.studentId, signedInAt: new Date().toISOString() };
    try {
      localStorage.setItem('user', JSON.stringify(next));
    } catch {
      // Authentication remains active in memory for this browser session.
    }
    setUser(next);
  };
  const logout = () => {
    clearAccessToken();
    try {
      localStorage.removeItem('user');
    } catch {
      // Clearing in-memory state is sufficient for this browser session.
    }
    setUser(null);
  };
  const value = useMemo(() => ({ user, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

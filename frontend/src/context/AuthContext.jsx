import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const authChangedRef = useRef(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const result = await getCurrentUser();
        if (!authChangedRef.current) {
          setUser(result.data);
        }
      } catch {
        if (!authChangedRef.current) {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  async function login(credentials) {
    const result = await loginUser(credentials);
    authChangedRef.current = true;
    setUser(result.data);
    return result.data;
  }

  async function register(details) {
    const result = await registerUser(details);
    return result.data;
  }

  async function logout() {
    await logoutUser();
    authChangedRef.current = true;
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}

export { AuthProvider, useAuth };
